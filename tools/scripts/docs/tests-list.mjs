/*
    EVERY TEST, WRITTEN FROM THE TESTS THEMSELVES (the tests review, 2026-12-11: the list was written by hand, so its counts drifted from the tests and
    every new test file meant editing it by hand). Collects every test with `vitest list` (no test runs) and writes the part of the tests guide from
    "## Every test, in detail" to its end: the groups, then each file's tests under the describe blocks they stand in, in the
    words the tests use. The guide's first part, above that heading, is written by hand.

        npm run docs:tests          writes it (about a minute: Vitest collects every file)
        npm run docs:tests:check    fails where the guide is not what it would write (npm run verify and CI)
        node tools/scripts/docs/tests-list.mjs --from list.json [--check]   from a list already collected (npx vitest list --json=list.json), or from
                                                                            a run's report (npx vitest run --reporter=json --outputFile.json=list.json; CI)
        ... --from report.json --partial [--check]   from a run of SOME files (a pull request runs only the tests its change reaches,
                                                     tools/scripts/ci/changed-tests.mjs): the files it ran are written again, every other file keeps
                                                     its part as the guide holds it, and a file no longer on disk leaves the list. A test file a
                                                     change touches always runs, so a part kept is a part whose file did not change.
*/

import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../../../", import.meta.url));
const GUIDE = join(ROOT, "docs/10-testing/01-app-tests-guide.md");
const START = "## Every test, in detail";

/** The groups, by what a test protects: the app's own parts first (each System's pages, the law, the documents, the tools round the Systems), then what holds
 *  every part (saving, the shared screen parts, the design system and the docs). A file joins the FIRST group one of whose patterns its path matches, so a
 *  test of a Business page's law stands with the law. Their headings are the guide's anchors (owner, 2026-12-27 14:15 UTC+2: "can you group the tests
 *  according to their purpose?"). */
const match = (...patterns) => path => patterns.some(pattern => pattern.test(path));
export const GROUPS = [
    {
        name: "Law by country",
        about: "What each country's law sets, for GB, IE, US, CA, AU and NZ: registrations and taxes, legal figures in force and their sources, staff pay, leave, overtime and holidays, contracts, product safety and room capacity.",
        test: match(/^src\/framework\/engine\/legal\//, /\/editors\/legal\/(LegalExpenseCard|registrationsAndTaxes)\./, /\/CountryScenarios\./, /\/engine\/(overtime|staffPerHour|KeyDates|Sources)\./,
            /\/financial\/(employerCosts|parentalLeave|fairPay|staffCheck)\./)
    },
    {
        name: "Identity & Brand",
        about: "The Identity and Brand Systems: the Legal Entity and its founders, the Opening Date, positioning, purpose, Mission and Ambassador, the brand style, palette and inventory.",
        test: match(/\/editors\/(Brand|AssetPreview|LegalEntity|FoundersProfile|OpeningDate)/, /\/editors\/(legal|purpose)\//, /\/editors\/foundation\/identityLink\./,
            /\/engine\/(BrandInventory|Palette|PurposeRelevance|DifferentiationFromOpenings|FoundersProfile|BusinessStage)\./, /\/choices\/(Mission|Ambassador)/)
    },
    {
        name: "Business: Foundation & Engagement",
        about: "Who the business sells to and how: Segments, Profiles, Offerings, Competitors and marketplaces, the questions each is asked, the channels, the customer journey and its suggestions.",
        test: match(/\/editors\/(BusinessFoundation|BusinessEngagement|OfferingInfo)/, /\/editors\/(engagement|foundation)\//, /\/engine\/choices\/(?!Strategy)/, /\/engine\/(businessFoundation|channels)\//,
            /\/engine\/(countedOfferings|channelNamesMatch|OfferingChannels|JourneySuggestions|RelationshipFit|reviewSites|FoundationShaping|FunctionalNeeds|ActionOrder|longLists|offeringRemoval)\./, /^src\/pages\/segmentPage\./)
    },
    {
        name: "Business: Infrastructure & Capability",
        about: "What the business needs to deliver: activities and their hours, people, founders and staff, time off, resources, suppliers and their costs, demand against capacity, and the other Capabilities' pages.",
        test: match(/\/editors\/capability\//, /\/editors\/ProcessLibrary/, /\/engine\/capability\/(?!taskbookPlan|tasks|timelineWindow)/,
            /\/engine\/(CapabilityDescriptions|DemandCapacity|DemandRecheck|demandReaders|ResourceStatuses|Responsibility|PartnerGroupHelp|CardExtras|CostNature)\./)
    },
    {
        name: "Business: Financials",
        about: "The money: costs, prices, funding, the cash flow and position, the forecast and the founders' period, the owner's minimum pay and the survival budget.",
        test: match(/\/editors\/(Financial|FundsBlock)/, /\/engine\/financial\//, /\/engine\/(BusinessForecast|FounderPeriod|OwnerMinimumPay|offeringEconomics|PaymentScheduling)\./)
    },
    {
        name: "Strategy",
        about: "The Strategy System: its choices, dates, roadmap and its zoom.",
        test: match(/\/editors\/(Strategy|roadmap)/, /\/choices\/Strategy/)
    },
    {
        name: "Business documents",
        about: "The documents built from the answers, the Review, and the export: every printed figure and word matches the app.",
        test: match(/\/engine\/(BusinessDocuments|BusinessDocumentImages|ReviewItems|countedOfferingsDocuments)\./, /\/engine\/(businessDocuments|export)\//, /\/workbook\/FinancialDocuments\./, /\/editors\/answer\//,
            /^src\/pages\/(ExportFlow|Review)\./)
    },
    {
        name: "Workbook, Calendar & tools",
        about: "Everything round the Systems: the Workbook and its Taskbook, the Calendar, Notes, Search, Settings, the Menu, the header, the Organisations page, the System pages, the tour and the Beta questions.",
        test: match(/^src\/components\/(workbook|calendar|menu|notepad|shell|systems)\//, /\/capability\/(taskbookPlan|tasks|timelineWindow)\./, /\/engine\/(Search|GlobalSettings)\./,
            /^src\/pages\/(Workbook|GlobalSettings|Landing|SystemSelection|Conversation)\./, /^src\/data\/(glossaryPlaces|betaQuestionnaire|edition|deviceWords)\./,
            /^src\/services\/(Glossary|BetaQuestionnaire|Terms|Welcome|Turnstile|AppInstall)Service\./)
    },
    {
        name: "Saving & examples",
        about: "Saving and loading an Organisation, bringing old answers up to date, undoing a removal, and the two example businesses, page by page.",
        test: match(/^src\/services\//, /^src\/data\/examples\//, /^src\/pages\/examplePages\./, /\/engine\/(CapabilityMigration|RetiredCodes|ValueIds|RemovalPatch|autoFilled|answerReaders|BusinessUnlock)\./,
            /\/engine\/answers\//)
    },
    {
        name: "Shared screen parts",
        about: "The parts every page is built from: tiles, dialogs, floating cards and links, cards, fields, rails, the shared controls, card dates and statuses, and the shared hooks.",
        test: match(/^src\/components\//, /^src\/hooks\//, /\/engine\/(cards|status|fields)\//, /\/engine\/(CardDates|ampersandLabels)\./, /^src\/data\/(resource|system)Icons\./)
    },
    {
        name: "Design system & docs",
        about: "The look stays on the tokens, the design library agrees with the app, the documents name only what exists, the Systems' Markdown files agree, and the house rules.",
        test: match(/^src\/(library|styles|docs|test)\//, /^src\/framework\/parser\//)
    }
];

/** A heading's anchor, as GitHub makes it: lower case, punctuation dropped, each space a hyphen. */
const anchorOf = heading => heading.toLowerCase().replace(/[^a-z0-9 -]/g, "").replace(/ /g, "-");

/** Every test vitest collects: [{ file, titles }], `titles` its describe blocks then its own name. */
function collect(from) {
    let list;
    if (from) {
        list = JSON.parse(readFileSync(from, "utf8"));
        // (Or the report of the run itself (vitest run --reporter=json): CI writes it beside the unit tests, so the tests are not collected twice; the same
        // tests, the same words; owner, 2026-12-12, "other smart and efficient ways to optimise and speed up the checks".)
        if (list.testResults) {
            // (A test skipped on purpose (skipIf, a writer run by hand) is not in `vitest list`: left out here too.)
            list = list.testResults.flatMap(file => file.assertionResults.filter(test => !["skipped", "pending", "todo"].includes(test.status)).map(test => ({ file: file.name, name: [...test.ancestorTitles, test.title].join(" > ") })));
        }
    } else {
        const dir = mkdtempSync(join(tmpdir(), "tests-list-"));
        try {
            const out = join(dir, "list.json");
            execFileSync(process.platform === "win32" ? "npx.cmd" : "npx", ["vitest", "list", "--json=" + out], { cwd: ROOT, stdio: ["ignore", "ignore", "inherit"], shell: process.platform === "win32" });
            list = JSON.parse(readFileSync(out, "utf8"));
        } finally {
            rmSync(dir, { recursive: true, force: true });
        }
    }
    // (No test's own words hold " > ", the separator vitest puts between a describe block and what is in it.)
    return list.map(entry => ({ file: entry.file.replace(/\\/g, "/").slice(entry.file.replace(/\\/g, "/").indexOf("/src/") + 1), titles: entry.name.split(" > ") }));
}

const count = n => n.toLocaleString("en-GB");

/** The generated part of the guide. */
export function write(tests, kept = new Map()) {
    // (Files in name order, as on a disk; the tests of a file in the order they are written.)
    const byFile = new Map();
    for (const test of tests) {
        if (!byFile.has(test.file)) {
            byFile.set(test.file, []);
        }
        byFile.get(test.file).push(test.titles);
    }
    const files = [...new Set([...byFile.keys(), ...kept.keys()])].sort((a, b) => a.localeCompare(b, "en"));
    const groupOf = file => GROUPS.find(group => group.test(file)) ?? null;
    const lost = files.filter(file => !groupOf(file));
    if (lost.length) {
        throw new Error("A test file in no group (add its folder to GROUPS in tools/scripts/docs/tests-list.mjs): " + lost.join(", "));
    }
    const out = [START, ""];
    out.push("Written by `npm run docs:tests` from the tests themselves (`vitest list`); do not edit it by hand. Each test is listed in its own words under the describe blocks it stands in; `npm run docs:tests:check` (in `npm run verify` and CI) fails when a test is added, renamed or removed without this list.", "");
    // (No totals for the whole list, a group or a folder: every new test would change them, so two pull requests that add tests to different files would conflict. Each file and describe block keeps its own count; standard, section 2, item 2.)
    out.push("The groups: " + GROUPS.map(group => "[" + group.name + "](#" + anchorOf(group.name + ": every test") + ")").join(", ") + ".", "");
    for (const group of GROUPS) {
        const own = files.filter(file => groupOf(file) === group);
        out.push("## " + group.name + ": every test", "", group.about, "");
        const folders = [...new Set(own.map(file => file.slice(0, file.lastIndexOf("/") + 1)))];
        for (const folder of folders) {
            const inFolder = own.filter(file => file.slice(0, file.lastIndexOf("/") + 1) === folder);
            out.push("### " + folder, "");
            for (const file of inFolder) {
                if (!byFile.has(file)) {
                    out.push(kept.get(file));
                    continue;
                }
                const own = byFile.get(file);
                out.push("#### " + file.slice(folder.length) + " (" + count(own.length) + ")", "");
                // (Each describe block once, with the number of tests under it, then what is in it, a level deeper.)
                let open = [];
                for (const titles of own) {
                    const blocks = titles.slice(0, -1);
                    let same = 0;
                    while (same < open.length && same < blocks.length && open[same] === blocks[same]) {
                        same++;
                    }
                    for (let depth = same; depth < blocks.length; depth++) {
                        const under = own.filter(other => blocks.slice(0, depth + 1).every((title, at) => other[at] === title) && other.length > depth + 1).length;
                        out.push("  ".repeat(depth) + "- **" + blocks[depth].trim() + "** (" + count(under) + ")");
                    }
                    open = blocks;
                    out.push("  ".repeat(blocks.length) + "- " + titles[titles.length - 1].trim());
                }
                out.push("");
            }
        }
    }
    return out.join("\n");
}

/** Each file's part of a list already written (its "####" heading, its tests and the blank line after), by the file's path. */
export function partsOf(list) {
    const parts = new Map();
    let folder = "";
    let file = null;
    for (const line of list.split("\n")) {
        if (line.startsWith("## ")) {
            file = null;
        } else if (line.startsWith("### ")) {
            folder = line.slice(4);
            file = null;
        } else if (line.startsWith("#### ")) {
            file = folder + line.slice(5).replace(/ \([\d,]+\)$/, "");
            parts.set(file, [line]);
        } else if (file) {
            parts.get(file).push(line);
        }
    }
    return new Map([...parts].map(([path, lines]) => [path, lines.join("\n").replace(/\n+$/, "\n")]));
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
    const fromAt = process.argv.indexOf("--from");
    const guide = readFileSync(GUIDE, "utf8").replace(/\r\n/g, "\n");
    const at = guide.indexOf("\n" + START + "\n");
    if (at < 0) {
        throw new Error("The guide has no \"" + START + "\" heading.");
    }
    const tests = collect(fromAt > 0 ? process.argv[fromAt + 1] : null);
    // (A run of some files: every other file still on disk keeps its part as written.)
    const ran = new Set(tests.map(test => test.file));
    const kept = process.argv.includes("--partial")
        ? new Map([...partsOf(guide.slice(at + 1))].filter(([file]) => !ran.has(file) && existsSync(join(ROOT, file))))
        : new Map();
    const generated = write(tests, kept);
    const next = guide.slice(0, at + 1) + generated;
    if (process.argv.includes("--check")) {
        if (next !== guide) {
            console.error("docs/10-testing/01-app-tests-guide.md: its list of every test is not the tests' own: run npm run docs:tests and commit the guide.");
            process.exit(1);
        }
        console.log("The tests guide lists every test.");
    } else {
        writeFileSync(GUIDE, next);
        console.log("Written: docs/10-testing/01-app-tests-guide.md, every test.");
    }
}
