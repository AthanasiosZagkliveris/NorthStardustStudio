import { UsageCounts } from "../../services/UsageCountService.ts";
import TabList from "../controls/TabList.tsx";
import { useEffect, useMemo, useRef, useState, Fragment } from "react";
import AddButton from "../controls/AddButton.tsx";
import MenuOption from "../controls/MenuOption.tsx";
import { usePopupDismiss } from "../controls/PopupPanel.tsx";
import WorkbookTools from "./WorkbookTools.tsx";
import RadioChoice from "../controls/RadioChoice.tsx";
import ResponsibilityFilter from "../interview/fields/ResponsibilityFilter.tsx";
import ForecastTable from "./ForecastTable.tsx";
import { BreakEvenChart, CashTimelineChart, ProfitChart } from "../interview/editors/FinancialChart.tsx";

import { ReviewManager } from "../../framework/application/ReviewManager.ts";
import {
    CANVAS_BLOCKS,
    businessModelCanvas,
    businessForecast,
    businessForecastContent,
    businessModelCanvasData,
    businessPlan,
    businessPlanForExport,
    financialPlan,
    fundingRequest,
    onePageSummary,
    type FoundationSessions
} from "../../framework/engine/BusinessDocuments.ts";
import type { ExportContent } from "../../framework/engine/export/ExportContentBuilder.ts";
import {
    type ForecastPeriod,
    forecastCsv,
    forecastView
} from "../../framework/engine/financial/FinancialForecast.ts";
import { contentSectionsHtml, documentMetaHtml } from "../../framework/engine/export/PdfExporter.ts";
import { OrganizationService } from "../../services/OrganizationService";
import { asGlobalSettings } from "../../framework/engine/GlobalSettings";
import { StorageService } from "../../services/StorageService.ts";
import { BetaQuestionnaireService } from "../../services/BetaQuestionnaireService.ts";
import { systems } from "../../data/systems.ts";
import { EDITION } from "../../data/edition.ts";
import { isExampleOrganization } from "../../services/ExampleOrganizations.ts";

const reviewManager = new ReviewManager();

/** The four Foundation Systems, in their order. */
const FOUNDATION = systems.filter(system => system.capability === "foundation");

type DocumentId = "plan" | "canvas" | "summary" | "forecast" | "funding" | "financial-plan";
/** Each document's name in the usage counts (functions/api/count.js, DETAILS). */
const COUNTED_DOCUMENT: Record<DocumentId, string> = { plan: "business-plan", canvas: "canvas", summary: "summary", forecast: "forecast", funding: "funding-request", "financial-plan": "financial-plan" };

/** THE TWO KINDS OF DOCUMENT (Questions 20, section 14; owner, 2026-11-20 20:46 UTC+2): the Business Documents and the Financial Documents, each its tabs. */
type DocumentGroup = "business" | "financial";
const GROUP_TABS: Record<DocumentGroup, { id: DocumentId; label: string }[]> = {
    business: [{ id: "plan", label: "Business Plan" }, { id: "canvas", label: "Business Model Canvas" }, { id: "summary", label: "One-Page Summary" }],
    financial: [{ id: "forecast", label: "Financial Forecast" }, { id: "funding", label: "Funding Request" }, { id: "financial-plan", label: "Financial Plan" }]
};
const TAB_NAME = (id: DocumentId) => [...GROUP_TABS.business, ...GROUP_TABS.financial].find(tab => tab.id === id)?.label ?? "";

const PERIODS: { id: ForecastPeriod; label: string }[] = [
    { id: "annual", label: "Annually" },
    { id: "quarterly", label: "Quarterly" },
    { id: "monthly", label: "Monthly" }
];

/** Saves text as a file, as the other exports do. */
function download(text: string, filename: string, type: string) {
    const url = URL.createObjectURL(new Blob([text], { type }));
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

/** On screen, a cover line that only says again the name in the title ("Organisation: …") is left out; the exports print the cover as it is. */
function onScreen(content: ExportContent): ExportContent {
    return { ...content, documentMeta: content.documentMeta?.filter(line => !(line.startsWith("Organisation: ") && (content.documentTitle ?? "").includes(line.slice("Organisation: ".length)))) };
}

/**
 * THE EXPORT OF A DOCUMENT: one button with its symbol and the word, opening a menu of the formats (the sort menu's look, MenuOption); a format
 * pressed is downloaded and the menu closes.
 */
function ExportMenu({ what, options, disabled }: { what: string; options: { label: string; run: () => void }[]; disabled?: boolean }) {
    const [open, setOpen] = useState(false);
    const box = useRef<HTMLDivElement | null>(null);
    usePopupDismiss(open, [box], () => setOpen(false));
    return (
        <div className="strategy-sort" ref={box}>
            <AddButton className="header-tool" aria-label={"Export the " + what} aria-haspopup="menu" aria-expanded={open} disabled={disabled} onClick={() => setOpen(current => !current)}>
                <svg className="header-tool-icon" viewBox="2.97 2.97 14.05 14.05" aria-hidden="true">
                    <path d="M10 3.5v9M6.5 9 10 12.5 13.5 9M4 13.5v2a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1v-2" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" />
                </svg>
                <span className="header-tool-word">Export</span>
            </AddButton>
            {open && (
                <div className="strategy-sort-menu" role="menu" aria-label={"Export the " + what + " as"}>
                    {options.map(option => (
                        <MenuOption key={option.label} onClick={() => { setOpen(false); option.run(); }}>{option.label}</MenuOption>
                    ))}
                </div>
            )}
        </div>
    );
}

/**
 * THE BUSINESS DOCUMENTS, a section of the Workbook (owner, 2026-11-09: "Place the Business Documents in the Workbook, and its sections as subsections"):
 * what the Foundation capability adds up to -- the Business Plan, the Business Model Canvas and the Financial Forecast, its three subsections (a tab each) --
 * previewed and exported. Built on every visit from what is saved (BusinessDocuments.ts), so they are never out of date and never edited here: to change a
 * line, change the answer it came from.
 */
export default function BusinessDocumentsView({ organizationId, group = "business", start }: { organizationId: string; group?: DocumentGroup; /** The tab to open on (a link to a moved record). */ start?: DocumentId }) {

    const [documentId, setDocumentId] = useState<DocumentId>(() => start && GROUP_TABS[group].some(tab => tab.id === start) ? start : GROUP_TABS[group][0].id);
    const [period, setPeriod] = useState<ForecastPeriod>("annual");
    const [untilYear, setUntilYear] = useState<number | null>(null);

    const loaded = useMemo(() => {

        if (!organizationId) {
            return null;
        }

        OrganizationService.flushPendingWrites();

        const byId = Object.fromEntries(FOUNDATION.map(system => [
            system.id,
            StorageService.loadInterview(organizationId, system.number)
        ]));

        const sessions: FoundationSessions = {
            identity: byId.identity,
            brand: byId.brand,
            business: byId.business,
            strategy: byId.strategy,
            organisationName: OrganizationService.getSummary(organizationId)?.name ?? "",
            globalSettings: asGlobalSettings(OrganizationService.getGlobalSettings(organizationId))
        };

        /* Which Systems are not finished, said rather than enforced:
           a plan drawn from three and a half Systems is still worth
           reading, as long as it says so. */
        const unfinished = FOUNDATION
            .map(system => {
                const session = byId[system.id];
                if (!session) {
                    return system.title + " (not started)";
                }
                return reviewManager.validate(session).valid ? null : system.title;
            })
            .filter((entry): entry is string => entry !== null);

        return {
            sessions,
            unfinished,
            plan: businessPlan(sessions),
            funding: fundingRequest(sessions),
            financialPlan: financialPlan(sessions),
            canvas: businessModelCanvas(sessions),
            summary: onePageSummary(sessions),
            canvasData: businessModelCanvasData(sessions),
            forecast: businessForecast(sessions)
        };

    }, [organizationId]);

    // THE BETA (Research 8, sections 2 and 8.2): the documents read as always; each one opened in the Organisation that completed Foundation is noted (E1),
    // and closing them makes the end due. A download waits for the end: until it is saved, a format chosen opens it. (Outside the Beta every download is open.)
    const own = BetaQuestionnaireService.read().foundationComplete === organizationId;
    useEffect(() => {
        if (loaded && own) {
            BetaQuestionnaireService.noteDocument(TAB_NAME(documentId));
        }
    }, [loaded, own, documentId]);
    useEffect(() => () => { if (own) BetaQuestionnaireService.documentClosed(); }, [own]);
    const whenOpen = (run: () => void) => () => {
        if (BetaQuestionnaireService.downloadsOpen()) {
            run();
            // (A document exported counts, by its name, in the founder's own Organisation: Research 28, s3.)
            UsageCounts.step("document-exported", OrganizationService.getSummary(organizationId), COUNTED_DOCUMENT[documentId]);
            return;
        }
        if (!BetaQuestionnaireService.reach("end")) {
            BetaQuestionnaireService.open("end");
        }
    };
    // (An example has no downloads: it stays inside TILES (Interface 11, section 7).)
    const example = EDITION === "foundation" && isExampleOrganization(organizationId, OrganizationService.getSummary(organizationId)?.name);

    if (!loaded) {
        return null;
    }

    const content: ExportContent = documentId === "canvas" ? loaded.canvas : documentId === "summary" ? loaded.summary : documentId === "funding" ? loaded.funding : documentId === "financial-plan" ? loaded.financialPlan : loaded.plan;

    /* The forecast: to the plan's last year unless a nearer one is chosen. */
    const planYearCount = loaded.forecast.years;
    const lastYear = Math.min(untilYear ?? planYearCount, planYearCount);
    const view = forecastView(loaded.forecast.forecast, period, lastYear);
    const yearLabel = (year: number) => "Year " + year + " (to " +
        loaded.forecast.forecast.months[Math.min(year * 12, loaded.forecast.forecast.months.length) - 1] + ")";
    const exportCsv = () => download(
        forecastCsv(view, {
            organization: loaded.forecast.name,
            currency: loaded.forecast.currency,
            notes: loaded.forecast.forecast.notes
        }),
        (loaded.forecast.name + " financial forecast " + period)
            .replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, "").toLowerCase() + ".csv",
        "text/csv;charset=utf-8"
    );

    /* What an export writes: the Forecast at its period; the Business Plan with the Financial Documents as its appendix (owner, 2026-11-20 20:47 UTC+2). */
    const exported = (): ExportContent => documentId === "forecast"
        ? businessForecastContent(loaded.sessions, period, lastYear)
        : documentId === "plan"
            ? businessPlanForExport(loaded.plan, [loaded.funding, loaded.financialPlan, businessForecastContent(loaded.sessions, period, lastYear)])
            : content;

    /* Any saved session will do to export from: the document carries
       its own title and content (see ExportContent.documentTitle). */
    const anySession = loaded.sessions.business ?? loaded.sessions.identity ??
        loaded.sessions.brand ?? loaded.sessions.strategy ?? null;

    return (
        <section className="business-documents" aria-label={group === "financial" ? "Financial Documents" : "Business Documents"}>

                {loaded.unfinished.length > 0 && (
                    <p className="business-documents-note" role="status">
                        Not finished yet: {loaded.unfinished.join(", ")}. The documents use what has been answered so far.
                    </p>
                )}

                <TabList
                    label="Document"
                    tabs={GROUP_TABS[group]}
                    value={documentId}
                    onChange={setDocumentId}
                />

                {/* ONE EXPORT (owner, 2026-11-09: "a single button, with CSV, MD and PDF drop down options. It should have its symbol too"), in the Workbook's
                    title row with the other buttons (WorkbookTools): the formats the document has, the Forecast's CSV too. */}
                {/* (THE FORECAST'S PERIOD AND LENGTH IN A FUNNEL (owner, 2026-12-15 13:32 UTC+2, the title row with Annually / Quarterly / Monthly, Year 1 to 3 and
                    the "Aa": "Create a funnel and place them in"): the Workbook's one funnel (ResponsibilityFilter, as the Glossary's) in the title row, its card
                    holding the two radio groups, a line between them; filled while either leaves its start (Annually, every year). On an upright phone the
                    groups stand in the panel of the page's buttons directly (FilterInline).) */}
                {documentId === "forecast" && <WorkbookTools>
                    <ResponsibilityFilter
                        label="Choose the Forecast's period and years"
                        off={new Set()}
                        onToggle={() => undefined}
                        active={period !== "annual" || lastYear < planYearCount}
                        content={<>
                            <RadioChoice
                                className="workbook-forecast-choice"
                                label="Forecast period"
                                group="forecast-period"
                                options={PERIODS.map(entry => ({ id: entry.id, label: entry.label }))}
                                value={period}
                                onChange={setPeriod}
                            />
                            <hr className="responsibility-filter-rule" />
                            <RadioChoice
                                className="workbook-forecast-choice"
                                label="Forecast"
                                group="forecast-years"
                                options={Array.from({ length: planYearCount }, (_, index) => ({ id: String(index + 1), label: "Year " + (index + 1), name: yearLabel(index + 1) }))}
                                value={String(lastYear)}
                                onChange={(next) => setUntilYear(Number(next) || planYearCount)}
                            />
                        </>}
                    />
                </WorkbookTools>}

                {!example && <WorkbookTools>
                    <ExportMenu
                        what={TAB_NAME(documentId)}
                        disabled={!anySession}
                        options={[
                            ...(documentId === "forecast" ? [{ label: "CSV", run: whenOpen(exportCsv) }] : []),
                            { label: "Markdown", run: whenOpen(() => anySession && reviewManager.exportMarkdown(anySession, "Foundation", exported())) },
                            { label: "PDF", run: whenOpen(() => anySession && reviewManager.exportPdf(anySession, "Foundation", exported())) }
                        ]}
                    />
                </WorkbookTools>}

                {/* ONE PAGE WITH ITS TABS (owner, 2026-11-10, 18:27: "Connect the tags with the content as a solid page with page tags"): the chosen document is
                    drawn on one sheet under the tabs, the chosen tab opening into it; the Plan's own sheet is that page. */}
                <div className="business-documents-page" data-first-tab={documentId === GROUP_TABS[group][0].id ? "" : undefined} data-last-tab={documentId === GROUP_TABS[group][GROUP_TABS[group].length - 1].id ? "" : undefined} role="tabpanel" aria-label={TAB_NAME(documentId)}>

                {documentId === "canvas" && (
                    <div className="business-canvas-head">
                        <h2 className="business-canvas-title">Business Model Canvas</h2>
                        <p className="business-canvas-organization">{loaded.canvasData.name}</p>
                    </div>
                )}

                {documentId === "canvas" && (
                    /* The canvas as it is drawn on a wall: nine boxes,
                       the offer in the middle, what makes it on the left,
                       who it is for on the right, money along the bottom. */
                    <div className="business-canvas" aria-label={"Business Model Canvas: " + loaded.canvasData.name}>
                        {CANVAS_BLOCKS.map(block => (
                            <section
                                className={"business-canvas-box business-canvas-" + block.id}
                                key={block.id}
                                aria-labelledby={"canvas-" + block.id}
                            >
                                {/* A label, not a heading: see .business-canvas-label. */}
                                <p className="business-canvas-label" id={"canvas-" + block.id}>{block.title}</p>
                                {loaded.canvasData.blocks[block.id].length === 0
                                    ? <p className="business-canvas-empty">Not answered yet.</p>
                                    : (
                                        <ul className="business-hanging-list">
                                            {loaded.canvasData.blocks[block.id].map((entry, index) => (
                                                <li key={entry + index}>{entry}</li>
                                            ))}
                                        </ul>
                                    )}
                            </section>
                        ))}
                    </div>
                )}

                {documentId === "forecast" && (
                    <div className="business-forecast">
                        {/* The logo on the Forecast's cover, as on the Plan's. */}
                        <div className="business-forecast-head">
                            {loaded.plan.documentLogo && (
                                <div className="business-forecast-logo">
                                    <div className="business-document-logo">
                                        <img src={loaded.plan.documentLogo.src} alt={loaded.plan.documentLogo.alt} />
                                    </div>
                                </div>
                            )}
                        </div>
                        {view.tables.map(table => (
                            <Fragment key={table.title}>
                                <ForecastTable table={table} currency={loaded.forecast.currency} format={loaded.forecast.format} annual={period === "annual"} />
                                {/* (UNDER THE CASH-FLOW FORECAST, ITS TWO CHARTS (Questions 20, section 14; owner, 2026-11-20 18:35 UTC+2: records go to the Workbook): the funding's
                                    month by month, then with the expected revenue; each once.) */}
                                {/* (UNDER THE PROFIT & LOSS, ITS TWO CHARTS (owner, 2026-12-14 12:08 UTC+2, "Charts - go on"; the charts proposal, charts 2 and 3): when the revenue
                                    covers the costs, and each month's profit or loss; month by month whatever the period above.) */}
                                {table.title === "Profit & Loss Forecast" && (
                                    <>
                                        <p className="business-forecast-caption">Break-even</p>
                                        <BreakEvenChart months={loaded.forecast.forecast.months} profitAndLoss={loaded.forecast.forecast.profitAndLoss} format={loaded.forecast.format} />
                                        <p className="business-forecast-caption">Profit or Loss by Month</p>
                                        <ProfitChart months={loaded.forecast.forecast.months} profitAndLoss={loaded.forecast.forecast.profitAndLoss} format={loaded.forecast.format} />
                                    </>
                                )}
                                {table.title === "Cash-Flow Forecast" && (
                                    <>
                                        {/* (THE LOAN REPAYMENTS, where a loan is recorded (owner, 2026-11-27 03:16 UTC+2): each loan and whether its repayments are counted.) */}
                                        {loaded.forecast.loanNotes.length > 0 && (
                                            <>
                                                <p className="business-forecast-caption">Loan Repayments</p>
                                                <ul className="business-forecast-notes business-hanging-list">
                                                    {loaded.forecast.loanNotes.map(note => <li key={note}>{note}</li>)}
                                                </ul>
                                            </>
                                        )}
                                        <p className="business-forecast-caption">Funding Timeline</p>
                                        <CashTimelineChart timeline={loaded.forecast.timeline} format={loaded.forecast.format} markers={loaded.forecast.runwayMonths !== null ? [{ month: loaded.forecast.runwayMonths + 1, label: "Funds run out", tone: "risk" }] : []} />
                                        <p className="business-forecast-caption">Revenue-Adjusted Financial Position</p>
                                        <CashTimelineChart
                                            timeline={loaded.forecast.revenueTimeline}
                                            without={loaded.forecast.withoutFundingTimeline}
                                            format={loaded.forecast.format}
                                            markers={[
                                                ...(loaded.forecast.breakEvenMonth !== null ? [{ month: loaded.forecast.breakEvenMonth, label: "Break even", tone: "good" as const }] : []),
                                                ...(loaded.forecast.exhaustionMonth !== null ? [{ month: loaded.forecast.exhaustionMonth, label: "Funds run out", tone: "risk" as const }] : [])
                                            ]}
                                            inLabel="Funding & revenue in"
                                        />
                                    </>
                                )}
                            </Fragment>
                        ))}
                        <ul className="business-forecast-notes business-hanging-list">
                            {loaded.forecast.forecast.notes.map(note => <li key={note}>{note}</li>)}
                        </ul>
                    </div>
                )}

                {(documentId === "plan" || documentId === "summary" || documentId === "funding" || documentId === "financial-plan") && (
                    <article className="business-document">
                        {/* The logo, above the title as on the printed cover. */}
                        {content.documentLogo && (
                            <div className="business-document-logo">
                                <img src={content.documentLogo.src} alt={content.documentLogo.alt} />
                            </div>
                        )}
                        {/* The page's own title is its one h1. */}
                        <h2 className="business-document-title">{content.documentTitle}</h2>
                        {/* (Its subtitle, what it is drawn from and over how long, is the heading's "i" on screen; the exports print it.) */}
                        {/* The same escaped HTML the PDF prints, its sections h3s under this h2. */}
                        <div dangerouslySetInnerHTML={{ __html: documentMetaHtml(onScreen(content)) + contentSectionsHtml(content, 3) }} />
                    </article>
                )}

                </div>

        </section>
    );

}
