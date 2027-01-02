import { describe, expect, test } from "vitest";
import { InterviewSession } from "../../interview";
import { businessModelCanvas, businessPlan, businessPlanForExport, financialPlan, fundingRequest, onePageSummary, readFoundation } from "../BusinessDocuments.ts";
import { offeringName } from "../export/ExportRenderers.ts";
import { monthsToTargetText } from "../financial/ContingencyFunds.ts";
import { frameworkRegistry } from "../FrameworkRegistry.ts";
import { MarkdownExporter } from "../export/MarkdownExporter.ts";
import lumenText from "../../../data/examples/lumen-and-loom-studio.json?raw";
import quillfieldText from "../../../data/examples/quillfield-automation-llc.json?raw";

/*
    THE DOCUMENTS PRINT WHAT THE APP HOLDS (owner, 2026-12-13: "Values, and texts should be the same"; Questions 20 s9).
    The Business Plan (with its Financial Appendix), the Business Model Canvas and the One-Page Summary are built from both examples, and:
    1. the name the founder typed for a Segment, Profile, Offering, Competitor or funding source (two words or more) reads exactly as typed wherever the
       documents print it;
    2. an Offering's price, as typed, is in view in every table row that gives the Offering's price.
*/

type Example = { name: string; systems: Record<string, Parameters<typeof InterviewSession.fromJSON>[0] & { responses?: unknown }> };

function documentsOf(example: Example) {
    const load = (number: number, id: string) => InterviewSession.fromJSON(example.systems[String(number)], frameworkRegistry.getFramework(id));
    const sessions = { identity: load(1, "identity"), brand: load(2, "brand"), business: load(3, "business"), strategy: load(4, "strategy"), organisationName: example.name, globalSettings: (example as { globalSettings?: unknown }).globalSettings };
    const markdown = (content: ReturnType<typeof businessPlan>) => new MarkdownExporter().toMarkdown(sessions.business, "Foundation", content);
    const text = [
        markdown(businessPlanForExport(businessPlan(sessions), [fundingRequest(sessions), financialPlan(sessions)])),
        markdown(businessModelCanvas(sessions)),
        markdown(onePageSummary(sessions))
    ].join("\n");
    return { text, sessions };
}

/** Every string answer with its path. */
function answers(value: unknown, path: string, found: { path: string; text: string; raw: string }[] = []): { path: string; text: string; raw: string }[] {
    if (typeof value === "string") {
        found.push({ path, text: value.replace(/\s+/g, " ").trim(), raw: value });
    } else if (Array.isArray(value)) {
        value.forEach((entry, index) => answers(entry, path + "[" + index + "]", found));
    } else if (value && typeof value === "object") {
        Object.entries(value).forEach(([key, entry]) => answers(entry, path + "." + key, found));
    }
    return found;
}

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Each printed form of a typed name that differs from it (its capitals changed), outside the founder's own sentences. */
function namesChanged(example: Example, documents: string): string[] {
    const typed = ["1", "2", "3", "4"].flatMap(system => answers(example.systems[system]?.responses, "S" + system)).filter(entry => entry.text && !entry.text.startsWith("data:"));
    // The founder's own sentences are printed as typed; a name inside one of them is the founder's wording, not the app's.
    let text = documents.replace(/\s+/g, " ");
    // (A note of several lines is printed a line, or a "Label: words" part, at a time.)
    const sentences = typed.flatMap(entry => [entry.text, ...entry.raw.split(/\n|: /).map(part => part.replace(/\s+/g, " ").trim())])
        .filter(sentence => sentence.split(" ").length >= 4);
    [...new Set(sentences)].sort((a, b) => b.length - a.length).forEach(sentence => { text = text.split(sentence).join(" ¶ "); });
    const names = new Set(typed.filter(entry => /\.(segments|profiles|offerings|competitors|funding)\[\d+\]\.name$/.test(entry.path) && entry.text.split(" ").length >= 2 && entry.text.split(" ").length <= 6).map(entry => entry.text));
    return [...names].flatMap(name => (text.match(new RegExp("(?<![\\w])" + escape(name) + "(?![\\w])", "gi")) ?? [])
        .filter(printed => printed !== name)
        .map(printed => "\"" + name + "\" printed as \"" + printed + "\""));
}

/** The rows of a table that give an Offering's price without the price as typed. */
function pricesChanged(example: Example, documents: string, sessions: ReturnType<typeof documentsOf>["sessions"]): string[] {
    const f = readFoundation(sessions);
    const streams = (example.systems["3"]?.responses as { value?: { streams?: { offeringId?: string; price?: string }[] } }[] | undefined)
        ?.flatMap(response => response.value?.streams ?? []) ?? [];
    const priced = streams.filter(stream => stream.offeringId && stream.price && Number.isFinite(Number(stream.price)));
    expect(priced.length).toBeGreaterThan(0);
    return priced.flatMap(stream => {
        const name = offeringName(f.foundationValue, stream.offeringId ?? "");
        const shown = f.format(Number(stream.price));
        return priceCells(documents, name).filter(cell => !cell.includes(shown)).map(cell => name + ": " + shown + " not in the Price cell \"" + cell + "\"");
    });
}

/** The Price cell of every table row that names the Offering in its first cell. */
function priceCells(documents: string, name: string): string[] {
    const cells = (line: string) => line.trim().replace(/^\||\|$/g, "").split("|").map(cell => cell.trim());
    const found: string[] = [];
    let priceAt = -1;
    for (const line of documents.split("\n")) {
        if (!line.startsWith("|")) {
            priceAt = -1;
        } else if (/^\|\s*-{3}/.test(line)) {
            continue;
        } else if (priceAt === -1) {
            priceAt = cells(line).indexOf("Price");
            if (priceAt === -1) {
                priceAt = -2;
            }
        } else if (priceAt >= 0 && cells(line)[0] === name) {
            found.push(cells(line)[priceAt] ?? "");
        }
    }
    return found;
}

describe("the documents print what the app holds", () => {

    test.each([["Lumen & Loom Studio", lumenText], ["Quillfield Automation", quillfieldText]])("%s: typed names keep their capitals", (_, text) => {
        const example = JSON.parse(text) as Example;
        const { text: documents } = documentsOf(example);
        expect(namesChanged(example, documents)).toEqual([]);
    });

    test.each([["Lumen & Loom Studio", lumenText], ["Quillfield Automation", quillfieldText]])("%s: each Offering's price as typed is in every row that prices it", (_, text) => {
        const example = JSON.parse(text) as Example;
        const { text: documents, sessions } = documentsOf(example);
        expect(pricesChanged(example, documents, sessions)).toEqual([]);
    });

    test("the check finds a changed name and a hidden price (it is not run on nothing)", () => {
        const example = JSON.parse(lumenText) as Example;
        const { text: documents, sessions } = documentsOf(example);
        expect(namesChanged(example, documents + "\nWe sell to london Homemakers.")).toEqual(["\"London Homemakers\" printed as \"london Homemakers\""]);
        expect(priceCells(documents, "Handwoven Throws").length).toBeGreaterThan(1);
        expect(pricesChanged(example, documents.replace(/£312\.50/g, "£311"), sessions).length).toBeGreaterThan(0);
    });

});

describe("each figure says what it counts", () => {

    test("the contingency fund's months to its target: a number within the plan, what it holds by the plan's end past it (never \"75 months\" in a 36-month plan)", () => {
        const format = (amount: number) => "£" + amount;
        const balance = Array.from({ length: 60 }, (_, index) => 100 * (index + 1));
        expect(monthsToTargetText({ monthsToTarget: 12, balance }, 36, format)).toBe("12");
        expect(monthsToTargetText({ monthsToTarget: 0, balance }, 36, format)).toBe("Reached at the opening");
        expect(monthsToTargetText({ monthsToTarget: 75, balance }, 36, format)).toBe("Not within the plan's 36 months: £3600 held by its end");
        expect(monthsToTargetText({ monthsToTarget: null, balance }, 36, format)).toBe("Not reached: nothing is set aside each month");
    });

    test.each([["Lumen & Loom Studio", lumenText], ["Quillfield Automation", quillfieldText]])("%s: the runs-out line and the Stress Test each say which funding they count, and no heading is numbered twice", (_, text) => {
        const { text: documents } = documentsOf(JSON.parse(text) as Example);
        expect(documents).not.toMatch(/Available resources are expected to be exhausted/);
        expect(documents).toMatch(/Every case counts the funding/);
        expect(documents.split("\n").filter(line => /^### \d+\. /.test(line))).toEqual([]);
    });

    test("the cash to raise before the opening and the Establishment need say why they differ (Lumen: all bought before the opening, £14,602 both, its £46 of costs paid ahead included; with its stools bought on the opening day, £14,590 with them)", () => {
        const { text: documents } = documentsOf(JSON.parse(lumenText) as Example);
        expect(documents).toMatch(/^\| Establishment \| £14,602 \| Before Apr 2025 \|.*Prepaid expenses £46 \|$/m);
        expect(documents).not.toContain("of one-time costs paid at or after the opening.");
        // (The same example with the workshop stools bought on the opening day instead.)
        const later = JSON.parse(lumenText.replace(/("id": "resource-lm-stools"[\s\S]*?"startDate": )"2025-03-26"/, "$1\"2025-04-01\"")) as Example;
        const { text: withLater } = documentsOf(later);
        expect(withLater).toMatch(/^\| Establishment \| £14,590 \| By Apr 2025 \|/m);
        expect(withLater).toContain("This table counts what is paid before the opening. The Establishment need, £14,590, adds £120 of one-time costs paid at or after the opening.");
    });

    test("the plan says what is ready at the opening and the starting inventory at cost (Lumen: 18 throws ready on 1 April and a 19th on 3 April, its weaving filling the opening hours, £4,297; Quillfield has none) (the opening stock plan, C4; Questions 19 s4.25)", () => {
        const { text: lumen } = documentsOf(JSON.parse(lumenText) as Example);
        expect(lumen).toMatch(/^\| Offering \| Units \| From \|/m);
        expect(lumen).toMatch(/^\| Handwoven Throws \| 18 \| 01\/04\/2025 \|/m);
        expect(lumen).toMatch(/^\| Handwoven Throws \| 1 \| 03\/04\/2025 \|/m);
        expect(lumen).toContain("Starting inventory at cost: £4,297, the stock bought (£3,502) and the production costs before the opening it carries (£795), moved from the Pre-Operating Expenses.");
        const { text: quillfield } = documentsOf(JSON.parse(quillfieldText) as Example);
        expect(quillfield).not.toContain("Ready at the Opening");
        expect(quillfield).not.toContain("Starting inventory at cost");
    });

    test("the Appendix shows the logo, the icon and each brand image once", () => {
        const { text: documents } = documentsOf(JSON.parse(lumenText) as Example);
        const appendix = documents.slice(documents.indexOf("### Brand Style Guide"));
        expect(appendix.match(/^#### Brand Images$/gm)?.length).toBe(1);
        expect(appendix).not.toMatch(/^#### Icon & Logo$/m);
        expect(appendix).not.toMatch(/herringbone-throw\.png/);
    });


    test.each([["Lumen & Loom Studio", lumenText], ["Quillfield Automation", quillfieldText]])("%s: Expected Sales is a table of each Offering's sales, price and revenue a month, the same figures as Each Offering's Economics", (_, text) => {
        const { text: documents } = documentsOf(JSON.parse(text) as Example);
        const sales = documents.slice(documents.indexOf("### Expected Sales"));
        expect(sales).toMatch(/^\| Offering \| Sales a month \| Price \| Revenue a month \|/m);
        const rows = sales.split("\n").filter(line => line.startsWith("| ")).slice(2).filter(line => !line.startsWith("| ---")).slice(0, 2);
        rows.forEach(row => {
            const [offering, count, price] = row.split(" | ").map(cell => cell.replace(/^\| /, ""));
            // The same Offering, price and sales in Each Offering's Economics.
            expect(documents).toMatch(new RegExp("\\| " + escape(offering) + " \\| " + escape(price) + " \\|.*\\| " + escape(count) + " \\|"));
        });
        // (Where the sales come from, a row a source with its sales a month: Start Up Loans' template, each activity with its expected results.)
        expect(sales).toContain("#### Where the Sales Come From");
        expect(sales).toMatch(/^\| Offering \| Where the sales come from \| Sales a month \| Based on \|/m);
    });


    test("the Executive Summary opens with the problem: each Segment's challenges, as typed on its Profiles", () => {
        const { text: documents } = documentsOf(JSON.parse(lumenText) as Example);
        const summary = documents.slice(documents.indexOf("## 1. Executive Summary"), documents.indexOf("## 2. "));
        const problem = summary.indexOf("The problem");
        expect(problem).toBeGreaterThan(-1);
        expect(summary.indexOf("Mass-market throws look generic and pill quickly")).toBeGreaterThan(problem);
        expect(summary.indexOf("Mass-market throws look generic and pill quickly")).toBeLessThan(summary.indexOf("was founded by"));
    });


    test("the Funding Request gives each use of funds its share, and the milestones the money reaches (Lumen)", () => {
        // (The busy & quiet periods proposal: the studio closed in the weeks both founders are on leave (B5), and the throws' buyers who come back now come to
        // the studio too, as How often? (O42, B7) makes their Repeat customers read the support channels, so fewer sales pay Etsy's fees and the post.)
        const { text: documents } = documentsOf(JSON.parse(lumenText) as Example);
        expect(documents).toMatch(/^\| Need \| Amount \| Share \| When \|/m);
        expect(documents).toMatch(/^\| Establishment \| £14,602 \| 31% \| Before Apr 2025 \|/m);
        expect(documents).toMatch(/^\| Total \| £46,507 \| 100% \|/m);
        expect(documents).toMatch(/^\| The opening, the Establishment need paid \| Apr 2025 \|/m);
        expect(documents).toMatch(/^\| Break even \| Nov 2025 \|/m);
    });


    test("Marketing and Sales names the channels by kind; each channel in full is in the Appendix (Lumen)", () => {
        const { text: documents } = documentsOf(JSON.parse(lumenText) as Example);
        const marketing = documents.slice(documents.indexOf("## 5. Marketing and Sales"), documents.indexOf("## 6. "));
        expect(marketing).toMatch(/^\| Kind \| Channels \| Used for \|/m);
        expect(marketing).toMatch(/^\| Social Media \| Instagram \|/m);
        expect(marketing).not.toContain("| Channel | Category | Carries | Used for |");
        const appendix = documents.slice(documents.indexOf("### Channels in Full"));
        expect(appendix).toMatch(/^\| Instagram \| Social Media \| All Offerings \| Discover, Evaluation, Support & Follow Up \|/m);
    });


    test("the Canvas keeps a few short items a block: channels and partners by kind, the founders' pay as one cost (Lumen)", () => {
        const { text: documents } = documentsOf(JSON.parse(lumenText) as Example);
        // (Each kind its first three channels and how many more; a payment channel is not a channel; the key resources the equipment, first five.)
        expect(documents).toContain("Social Media: Instagram<br>");
        expect(documents).not.toContain("Direct Payment: Card");
        expect(documents).toContain("Physical: Second-hand floor looms, Warping mill");
        expect(documents).not.toMatch(/Physical: [^\n]*(Liability insurance|Fibre broadband)/);
        expect(documents).toContain("Founders' pay (£3,000 a month)");
        expect(documents).toContain("Costs of each sale: £89 per product (Handwoven Throws), £30 per participant (Needle Weaving Workshops)");
        expect(documents).not.toContain("Instagram (Social Media)");
    });


    test("the Business Plan's Financial Documents part opens with the key figures, the same as the Funding Request's (Lumen)", () => {
        const { text: documents } = documentsOf(JSON.parse(lumenText) as Example);
        const part = documents.slice(documents.indexOf("## 10. Financial Documents"), documents.indexOf("## 11. "));
        expect(part).toMatch(/^\| Figure \| Amount \|/m);
        expect(part).toMatch(/^\| Funding need \| £46,507 \|/m);
        expect(part).toMatch(/^\| Available or confirmed \| £43,000 \|/m);
        expect(part).toMatch(/^\| Break even \| Nov 2025 \|/m);
        expect(documents).toContain("- Funding need: £46,507");
    });



    test("the Funding Request says what funders check, and the documents a lender also asks for (Questions 20 s21, the funding doc s9)", () => {
        const { text: lumen } = documentsOf(JSON.parse(lumenText) as Example);
        expect(lumen).toContain("### What Funders Check");
        expect(lumen).toMatch(/^\| Loan repayments, from the business's own cash \| £441 short, in Nov 2025 – Oct 2026 \| SBA, 13 CFR 120\.150 and Start Up Loans \|/m);
        expect(lumen).toContain("### Other Documents to Gather");
        expect(lumen).toContain("Three months of personal bank statements, proof of identity and proof of address.");
        const { text: quill } = documentsOf(JSON.parse(quillfieldText) as Example);
        expect(quill).toContain("each owner's Personal Financial Statement, SBA Form 413");
    });

    test("the One-Page Summary tells the plan's story in its own words and figures: problem, offer, competition, milestones, team, figures, the ask (Questions 20 s26)", () => {
        // (Quillfield, whose plan has a funding gap, so its summary ends with The Ask; Lumen has a gap too.)
        const { sessions } = documentsOf(JSON.parse(quillfieldText) as Example);
        const summary = new MarkdownExporter().toMarkdown(sessions.business, "Foundation", onePageSummary(sessions));
        const order = ["The Problem", "The Offer", "Competition", "Milestones", "Team", "Key Figures", "The Ask"].map(title => summary.indexOf(". " + title + "\n"));
        expect(order.every(at => at > 0)).toBe(true);
        expect([...order].sort((a, b) => a - b)).toEqual(order);
        // The same figures as the Business Plan and the Funding Request.
        expect(summary).toMatch(/^\| Funding need \| \$27,727 \|/m);
        expect(summary).toMatch(/^\| Break even \| Aug 2027 \|/m);
        expect(summary).toContain("is seeking $15,000 of additional funding towards a funding gap of $17,027.");
        expect(summary).toContain("### Use of Funds");
        const lumen = documentsOf(JSON.parse(lumenText) as Example).sessions;
        // (Lumen's need, £46,507 with the weaving filling every opening hour, passes the £43,000 it holds, so it asks for the rest (owner, 2026-12-31: "let's see how the app would deal with it").)
        expect(new MarkdownExporter().toMarkdown(lumen.business, "Foundation", onePageSummary(lumen))).toContain("is seeking £3,507 of additional funding towards a funding gap of £3,507.");
        expect(summary).toMatch(/^\| Founder \| Ownership \|/m);
    });

    test("the Market Analysis gives each Segment answer under a short name, a rating in words: never the app's question, never \"4 of 5\" (Questions 20 s9)", () => {
        for (const example of [lumenText, quillfieldText]) {
            const plan = new MarkdownExporter().toMarkdown(documentsOf(JSON.parse(example) as Example).sessions.business, "Foundation", businessPlan(documentsOf(JSON.parse(example) as Example).sessions));
            const market = plan.slice(plan.indexOf("## 3. Market Analysis"), plan.indexOf("## 4. "));
            const known = market.split("#### What we know of them").slice(1).map(part => part.split("####")[0]).join("\n");
            expect(known).not.toMatch(/\?:/);
            expect(known).not.toMatch(/\d of 5/);
        }
        const { sessions } = documentsOf(JSON.parse(lumenText) as Example);
        expect(new MarkdownExporter().toMarkdown(sessions.business, "Foundation", businessPlan(sessions))).toContain("- Household income: Above the median");
    });

    test("the Business Plan answers what Start Up Loans' template asks: insurance and its cost, each objective's term, a back-up plan in words (Questions 20 s9)", () => {
        const { sessions } = documentsOf(JSON.parse(lumenText) as Example);
        const plan = new MarkdownExporter().toMarkdown(sessions.business, "Foundation", businessPlan(sessions));
        expect(plan).toContain("- Liability insurance: £431 annually");
        expect(plan).toMatch(/^\| 1\.1\.1 Receive the funding \| Apr 2025 – Oct 2025, Short term \|/m);
        expect(plan).toContain("### Back-up Plan");
        expect(plan).toContain("The cash falls £2,843 short in Jun 2026, the funding sought counted. Any one of these keeps it above zero:");
        expect(plan).toContain("- Prices 4% higher.");
        expect(plan).not.toMatch(/\d of 5 \(Declining/);
    });

});
