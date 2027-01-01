import { Fragment, useEffect, useMemo, useState } from "react";
import TextLink from "../components/interview/fields/TextLink.tsx";
import { land } from "../components/interview/tiles/jumpTo.ts";
import { openCard } from "../components/notepad/notepadPlaces.ts";
import RowResetButton from "../components/controls/RowResetButton.tsx";
import NumberCell from "../components/controls/NumberCell.tsx";
import TextBox from "../components/controls/TextBox.tsx";
import TextField from "../components/controls/TextField.tsx";
import { useLocation, useNavigate } from "react-router-dom";

import AppFooter from "../components/shell/AppFooter";
import BackButton from "../components/controls/BackButton.tsx";
import { railId } from "../components/interview/rails/railItems.ts";
import { settingAnchor } from "../components/menu/settingsIndex.ts";
import { RAIL_TOP_CLEARANCE, scrollToRailSection } from "../components/interview/rails/useActiveRailSection.ts";
import AppHeader from "../components/shell/AppHeader";
import { limitedNumberText, NUMBER_LIMITS, type NumberLimit } from "../components/interview/fields/numberInput";
import {
    asGlobalSettings,
    capitalisationLimitOf,
    COUNTRY_CAPITALISATION_LIMITS,
    createChannelFeeRow,
    createGlobalSettings,
    defaultStageDurationTexts,
    stageDurationsOf,
    AMORTISATION_GROUPS,
    DEFAULT_AMORTISATION,
    USEFUL_LIFE_CATEGORIES,
    USEFUL_LIFE_GROUPS,
    channelFeePoints,
    type GlobalSettingsValue
} from "../framework/engine/GlobalSettings";
import { countryCurrency } from "../framework/engine/legal/LegalEntityJurisdictions";
import { labelWithCurrency } from "../framework/engine/financial/Currencies";
import { costText } from "../framework/engine/export/ExportRenderers";
import { assetUnitCost, isCostingStatus, isPurchaseGroup, type BusinessCapabilityValue, type BusinessResourceSlotValue } from "../framework/engine/answers/AnswerUtils";
import { channelFeeRowFor, ownFeeChannelNames, shownChannelFees } from "../framework/engine/financial/CalculatedLines";
import { capabilityCards, costCardName } from "../framework/engine/channels/ChannelResources";
import { asBusinessEngagementValue } from "../framework/engine/businessFoundation/engagementReaders";
import { OrganizationService } from "../services/OrganizationService";
import { systems } from "../data/systems";
import { StorageService } from "../services/StorageService";
import { AnswerType } from "../framework/enums/AnswerType";
import { asBusinessCapabilityValue, asLegalEntityValue } from "../framework/engine/answers/AnswerUtils";
import { asFinancialFoundationValue, costStartDates, derivedPlanStart, legalExpenseDates, withPlanStart, type FinancialFoundationValue } from "../framework/engine/financial/FinancialModel";
import FinancialPlanSettings from "../components/interview/editors/FinancialPlanSettings";
import { STAGES, addMonthsIso, dayWords, monthsBetweenIso, stageEnds, stageOf, stageMessages, type StageKey } from "../framework/engine/BusinessStage";
import { INFO as LEGAL_INFO } from "../components/interview/editors/legal/shared";
import InfoNote, { type InfoPoint } from "../components/interview/fields/InfoNote";
import FieldLabel, { LabelWords } from "../components/controls/FieldLabel";
import { USEFUL_LIFE_MEANING, defaultUsefulLife, usefulLifeGuide, usefulLifePoints, usefulLifeSources } from "../framework/engine/UsefulLifeReferences";
import { SOURCES } from "../framework/engine/Sources";
import TickBox from "../components/controls/TickBox.tsx";
import { USAGE_COUNTS_ON, UsageCounts } from "../services/UsageCountService";

/**
 * The business stages' durations, in the order the screen lists them: what each is and the unit it is counted in (months, the Growing stage's in years). The Opening Date is where Planning ends and
 * Launching starts; Managing and Growing start where the stage before ends.
 */
const STAGE_ROWS: readonly { field: "planning" | "launching" | "managing" | "growing"; stage: StageKey; label: string; unit: "months" | "years"; max: number; meaning: string }[] = [
    // (PLANNING RUNS FROM THE PLAN START (owner, 2026-12-18, one date): its Start is the Plan Start and its months are worked out to the Opening Date, shown, never typed.)
    { field: "planning", stage: "plan", label: "Planning", unit: "months", max: 120, meaning: "From the Plan Start to the Opening Date: the plan's first month, the earlier of the Opening Date and the earliest cost. A business with no Opening Date yet is planning." },
    { field: "launching", stage: "launch", label: "Launching", unit: "months", max: 120, meaning: "From the Opening Date: the first customers, the MVP, the proof that the market accepts it. The Early Positioning Statement is proved or changed within it." },
    { field: "managing", stage: "manage", label: "Managing", unit: "months", max: 120, meaning: "After Launching: stabilising, keeping customers, product-market fit. The Core Market Positioning stands for it." },
    { field: "growing", stage: "grow", label: "Growing", unit: "years", max: 50, meaning: "After Managing: scaling and expanding into new markets. The Corporate & Portfolio Positioning looks as far ahead." }
];

/** What the amortisation of an intangible asset is, and the standards its years come from (Global Settings > Assets > Intangible assets). */
const AMORTISATION_POINTS = [
    { title: "What it is", text: "Amortisation is depreciation for an asset you cannot touch: a licence, a permit, a franchise right, software, a website, a trademark. Its cost is spread over the years it serves the business, in a straight line." },
    { title: "UK & Ireland (FRS 102)", text: "Every intangible has a finite life, estimated from evidence. Where it cannot be estimated reliably, no more than 10 years." },
    { title: "International (IAS 38)", text: "A finite life is amortised. An asset with no foreseeable limit (a well-established brand) is not, and is tested for impairment each year." },
    { title: "US tax", text: "Intangibles bought with a business (goodwill, customer lists) are amortised over 15 years. Purchased software outside such a deal over 36 months." },
    { title: "Common practice", text: "Small companies write off websites and software over about 3 years, domain names and trademarks over 10." }
];
const AMORTISATION_SOURCES = [SOURCES.frs102Intangibles, SOURCES.ias38Examples, SOURCES.section197Amortisation, SOURCES.smallCompanyIntangibleLives];

/** The Settings' sections in the page's order, each found by its `data-rail` id (Research 22, S5). */
const SETTINGS_SECTIONS = ["Financial plan", "Business stages", "Channel Fee Table", "Royalties & commissions", "Assets", "Reserve", ...(USAGE_COUNTS_ON ? ["Usage counts"] : [])];
/** The usage counts' switch and what its "i" says (Research 28, s5): for this device, in every Organisation. */
const USAGE_COUNTS_POINTS = [
    "TILES counts openings, installs and finished steps, with the screen size, the country and the app version.",
    "Each count adds 1 to a daily total. Your answers stay on this device.",
    "The switch is for this device, in every Organisation."
];
/** The section last viewed, kept on this device so Settings reopens there (Research 22, S5; Apple: "Restore the most recently viewed pane"). */
const LAST_SECTION_KEY = "northstardust-settings-section";

/**
 * GLOBAL SETTINGS: the rates and limits the calculated lines read (GlobalSettings.ts), on a screen of their own, reached from the header. Every figure is
 * kept as it is typed, and saved at once. Back, and Escape, return to where it was opened from.
 */

/**
 * THE CAPITALISATION LIMIT'S "i" BY COUNTRY (P6, 2026-12-20): where the country's default stands (GlobalSettings.ts COUNTRY_CAPITALISATION_LIMITS) and where the
 * limit is the founder's own.
 */
const CAPITALISATION_LIMIT_HELP: Readonly<Record<string, string>> = {
    US: "Set at $2,500 for you: the IRS de minimis safe harbour lets a business without audited accounts expense an item or invoice up to it. Type another to change it.",
    CA: "Set at $500 for you: the CRA lets small tools under it be written off in the year they are bought (Class 12). Type another to change it.",
    NZ: "Set at $1,000 for you: Inland Revenue lets low-value assets under it be expensed when bought. Type another to change it.",
    "": "Your country sets no limit for the accounts: type the one your accountant uses. With none, every bought item is an asset."
};

export default function GlobalSettings() {

    const navigate = useNavigate();
    const location = useLocation();
    const [countsOn, setCountsOn] = useState(() => UsageCounts.isOn());
    const [organizationId] = useState(() => OrganizationService.getSelected());
    const [settings, setSettings] = useState<GlobalSettingsValue>(() =>
        asGlobalSettings(organizationId ? OrganizationService.getGlobalSettings(organizationId) : undefined)
    );

    // THE FINANCIAL PLAN'S OWN SETTINGS live in the answer of 4. Financial Foundation (Business System); this screen edits that answer.
    const [business] = useState(() => organizationId ? StorageService.loadInterview(organizationId, 3) : null);
    const [identity] = useState(() => organizationId ? StorageService.loadInterview(organizationId, 1) : null);
    const planSection = business?.getFramework().sections.find(section => section.answer?.type === AnswerType.FinancialFoundation);
    const capabilitySection = business?.getFramework().sections.find(section => section.answer?.type === AnswerType.BusinessCapability);
    const legalSection = identity?.getFramework().sections.find(section => section.title === "Legal Entity");
    const [plan, setPlan] = useState<FinancialFoundationValue | null>(() =>
        business && planSection ? withPlanStart(asFinancialFoundationValue(business.getResponse(planSection.number))) : null
    );
    const legalEntity = asLegalEntityValue(identity && legalSection ? identity.getResponse(legalSection.number) : undefined);
    // The Infrastructure & Capability cards: each asset's own useful life is set under its group (Useful Life).
    const [capabilityValue, setCapabilityValue] = useState<BusinessCapabilityValue>(() =>
        asBusinessCapabilityValue(business && capabilitySection ? business.getResponse(capabilitySection.number) : undefined)
    );

    const from = (location.state as { from?: { pathname: string; state?: unknown } } | null)?.from;
    // (A LINK THAT NAMES A PART of the screen -- a subchannel's Fees, a row of the Channel Fee Table -- lands on it: scrolled to and framed, as every link's target is.)
    const landOn = (location.state as { land?: string } | null)?.land;
    useEffect(() => {
        if (!landOn) {
            return;
        }
        const timer = window.setTimeout(() => {
            const target = document.querySelector<HTMLElement>('[data-anchor="' + CSS.escape(landOn) + '"], [data-rail="' + CSS.escape(landOn) + '"]');
            if (target) {
                land(target);
                // (A setting found by Search: its box takes the focus, ready to change; Research 22, S6.)
                if (target.dataset.anchor?.startsWith("setting-")) {
                    target.querySelector<HTMLElement>(".settings-control input, .settings-control button, .settings-control textarea")?.focus({ preventScroll: true });
                }
            }
        }, 120);
        return () => window.clearTimeout(timer);
    }, [landOn]);
    // SETTINGS REOPENS WHERE IT WAS LEFT (Research 22, S5; Apple: "Restore the most recently viewed pane"): the section at the top of the window is kept on this
    // device as the page scrolls, and the page opens at it next time, unless a link names a part of it.
    const sectionIds = useMemo(() => SETTINGS_SECTIONS.map(title => railId(title)), []);
    useEffect(() => {
        let frame = 0;
        const keep = () => {
            window.cancelAnimationFrame(frame);
            frame = window.requestAnimationFrame(() => {
                const atTop = sectionIds
                    .map(id => document.querySelector<HTMLElement>('[data-rail="' + id + '"]'))
                    .filter((element): element is HTMLElement => element !== null && element.getBoundingClientRect().top <= RAIL_TOP_CLEARANCE + 48)
                    .pop();
                localStorage.setItem(LAST_SECTION_KEY, atTop?.dataset.rail ?? sectionIds[0]);
            });
        };
        window.addEventListener("scroll", keep, { passive: true });
        return () => { window.removeEventListener("scroll", keep); window.cancelAnimationFrame(frame); };
    }, [sectionIds]);
    useEffect(() => {
        const last = localStorage.getItem(LAST_SECTION_KEY);
        if (landOn || !last || last === sectionIds[0]) {
            return;
        }
        const timer = window.setTimeout(() => scrollToRailSection(last), 120);
        return () => window.clearTimeout(timer);
        // (Once, as the page opens.)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const back = useMemo(() => () => {
        if (from && from.pathname !== "/settings") {
            navigate(from.pathname, { state: from.state });
        } else {
            navigate("/assistant", { state: { capability: "foundation" } });
        }
    }, [from, navigate]);

    useEffect(() => {
        if (!organizationId) {
            navigate("/");
        }
    }, [organizationId, navigate]);

    useEffect(() => {
        function onKey(event: KeyboardEvent) {
            if (event.key === "Escape" && !event.defaultPrevented) {
                back();
            }
        }
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [back]);

    if (!organizationId) {
        return null;
    }

    function change(patch: Partial<GlobalSettingsValue>) {
        const next = { ...settings, ...patch };
        setSettings(next);
        OrganizationService.saveGlobalSettings(organizationId as string, next);
    }

    /** The plan's first month for an Opening Date: the earlier of its month and the earliest card's cost. */
    function planStartFor(openingDate: string) {
        const capability = asBusinessCapabilityValue(business && capabilitySection ? business.getResponse(capabilitySection.number) : undefined);
        return derivedPlanStart(openingDate, [...costStartDates(capability), ...legalExpenseDates(legalEntity)], plan?.planStart ?? withPlanStart(asFinancialFoundationValue(undefined)).planStart);
    }

    /** The Plan Start as the first day of its month ("" where none): where Planning starts. */
    const shownPlanStart = planStartFor(settings.openingDate);
    const planStartIso = /^\d{4}$/.test(shownPlanStart.year) && /^\d{1,2}$/.test(shownPlanStart.month) ? shownPlanStart.year + "-" + shownPlanStart.month.padStart(2, "0") + "-01" : "";

    function changePlan(next: FinancialFoundationValue) {
        setPlan(next);
        if (business && planSection && organizationId) {
            business.saveResponse(planSection.number, next);
            StorageService.saveInterview(organizationId, business);
        }
    }

    /** One asset card's own years: written into the card, kept with the Infrastructure & Capability page. */
    function changeSlotLife(slotId: string, years: string, field: "usefulLife" | "amortisationYears" = "usefulLife") {
        const patch = (slot: BusinessResourceSlotValue) => slot.id === slotId ? { ...slot, [field]: years } : slot;
        const next: BusinessCapabilityValue = {
            ...capabilityValue,
            resources: Object.fromEntries(Object.entries(capabilityValue.resources).map(([group, subsections]) => [group, subsections.map(subsection => ({ ...subsection, slots: subsection.slots.map(patch) }))])),
            offering: { ...capabilityValue.offering, resources: capabilityValue.offering.resources.map(patch) }
        };
        setCapabilityValue(next);
        if (business && capabilitySection && organizationId) {
            business.saveResponse(capabilitySection.number, next);
            StorageService.saveInterview(organizationId, business);
        }
    }

    /** The asset cards of a group that carry a useful life: bought, and at or above the capitalisation limit. */
    function assetsOf(groupId: string): BusinessResourceSlotValue[] {
        const limit = capitalisationLimitOf(settings, legalEntity.organisation.country);
        const own = Object.values(capabilityValue.resources).flat().filter(subsection => subsection.id === groupId).flatMap(subsection => subsection.slots);
        const offered = capabilityValue.offering.resources.filter(slot => slot.group === groupId);
        return [...own, ...offered].filter(slot =>
            isCostingStatus(slot.status) && isPurchaseGroup(groupId) && (limit === null || (assetUnitCost(capabilityValue, slot) ?? 0) >= limit)
        );
    }

    /** The cards that buy an intangible group's right (a permit, a franchise fee): costed, with the group's cost option. */
    function intangiblesOf(costOption: string): BusinessResourceSlotValue[] {
        const all = [...Object.values(capabilityValue.resources).flat().flatMap(subsection => subsection.slots), ...capabilityValue.offering.resources];
        return costOption === "" ? [] : all.filter(slot => isCostingStatus(slot.status) && slot.costOption === costOption);
    }

    /* AN ASSET'S NAME OPENS ITS PAGE AND ITS CARD (owner, 2026-12-09, round 3: "When clicking on internal links (e.g. Assets at the settings), it should direct to
       that page, and open that card"): the Infrastructure & Capability page, then the resource's own card floating over it, as a Card note's link opens its card
       (openCard, notepadPlaces.ts). It opened the page alone. */
    function openCardsPage(cardId: string) {
        const target = capabilitySection?.number;
        const system = systems.find(each => each.id === "business");
        if (target !== undefined && system && organizationId) {
            openCard(navigate, organizationId, system.number, target, cardId);
        }
    }

    /* THE FIELD BANDS' RUN (Design 2 s8, "Every tint has a reason": a field band at 12%, alternating with the ground question by question, the first under any title
       untinted; owner, 2026-12-06, "On Settings, the lines and coloured bands system, needs improvement, and a logic!"): every row of the page takes the next step
       of the run as it is drawn (`data-band="on"` every second row), and a section's title or a group of assets starts the run again. The upright phone paints it
       (global-settings.css); the wider screens' tables keep their rows. */
    let bandAt = 0;
    const band = () => (bandAt++ % 2 === 1 ? "on" : undefined);
    const restartBands = () => { bandAt = 0; return null; };

    /** A section's title with its details in an "i" (nothing is written under it). */
    // (ON THE ONE SECTION BAND PART (Design 2 s8, "Section band": every band that opens a Section carries `.section-band`, drawn by section-band.css alone): its
    // 48px, its words' size on every screen, its double line before it; the first, under the page's title, has none.)
    const sectionTitle = (title: string, details?: string, first = false) => restartBands() ?? (
        <h2 className="review-group-title section-band" data-band-first={first || undefined}>
            <span>{title}</span>
            {details && <InfoNote label={title} points={[details]} />}
        </h2>
    );

    /** One labelled number box; what it means is in the "i" beside its label. (ITS UNIT IN ITS LABEL, as the Channel Fee Table's columns name theirs -- "Commission (%)" --: owner, 2026-11-30 16:18 UTC+2, round 14, "Be consistent how will present the information (symbols, %, time period, months, etc.)".) */
    function figureField(label: string, hint: string | InfoPoint[], value: string, onNext: (next: string) => void, limits: NumberLimit, unit = "", note?: React.ReactNode) {
        return (
            <div className="settings-field" data-band={band()} data-anchor={settingAnchor(label)}>
                <span className="field-label settings-label">
                    <LabelWords text={unit ? label + " (" + unit + ")" : label}>
                        {hint.length > 0 && <InfoNote label={label} points={typeof hint === "string" ? [hint] : hint} />}
                        {note}
                    </LabelWords>
                </span>
                <span className="settings-control">
                    <NumberCell
                        className="settings-number"
                        limits={limits}
                        aria-label={label}
                        value={value}
                        onChange={(event) => onNext(limitedNumberText(event.target.value, value, limits))}
                    />
                </span>
            </div>
        );
    }

    const orgCurrency = countryCurrency(legalEntity.organisation.country);

    /*
        THE CHANNEL FEE TABLE SHOWS WHAT THE ANSWERS USE (owner, 2026-11-15 15:10: "only information that is related to the answers should be presented. That
        covers the fees"): the rows of the Legal Entity's country (the UK's while none is chosen), and of those from the app's fee data only the ones a
        subchannel's or an expense card's name takes; a row the user made always shows. The other rows stay in the table, kept for when an answer names them.
    */
    const feeCountry = legalEntity.organisation.country.trim() || "GB";
    const engagementSection = business?.getFramework().sections.find(section => section.answer?.type === AnswerType.BusinessEngagement);
    const engagementValue = useMemo(() => asBusinessEngagementValue(business && engagementSection ? business.getResponse(engagementSection.number) : undefined), [business, engagementSection]);
    const usedNames = useMemo(() => [
        ...engagementValue.segments.flatMap(segment => segment.channels.map(channel => channel.name)),
        ...capabilityCards(capabilityValue).map(card => costCardName(card))
    ].filter(name => name.trim() !== ""), [engagementValue, capabilityValue]);
    // (A SUBCHANNEL THE USER NAMED where a fee is taken (ownFeeChannelNames) and no row of the country takes: a row of its own, ready to fill, "Entered by you";
    // it is kept once anything in it is typed. Owner, 2026-11-15 15:54.)
    const ownRows = [...new Set(ownFeeChannelNames(engagementValue))]
        .filter(name => !settings.channelFees.some(row => (row.country || "GB") === feeCountry && channelFeeRowFor(name, [{ ...row, status: "checked", commission: row.commission || "0" }], feeCountry) !== undefined))
        .map(name => ({ ...createChannelFeeRow(feeCountry), id: "fee-own-" + name.toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-" + feeCountry.toLowerCase(), channel: name, note: "Entered by you" }));
    const appFees = createGlobalSettings().channelFees;
    const shownFees = [...shownChannelFees(settings.channelFees, feeCountry, usedNames), ...ownRows];
    /** A change to a shown row: a row of the table changed in place; a subchannel's own row made a row of the table by the first thing typed in it. */
    const changeFee = (rowId: string, patch: Partial<GlobalSettingsValue["channelFees"][number]>) => change({
        channelFees: settings.channelFees.some(row => row.id === rowId)
            ? settings.channelFees.map(row => row.id === rowId ? { ...row, ...patch } : row)
            : [...settings.channelFees, ...ownRows.filter(row => row.id === rowId).map(row => ({ ...row, ...patch }))]
    });

    // The business stage today, and what each stage lasts (the Opening Date is where they start).
    const stageDurations = stageDurationsOf(settings);
    const todayStage: StageKey = stageOf(settings.openingDate, new Date(), stageDurations);

    const feeCell = (rowId: string, field: "commission" | "fixedFee" | "chargeback", label: string, limits: NumberLimit, value: string) => (
        <NumberCell
            className="settings-number"
            limits={limits}
            aria-label={label}
            value={value}
            onChange={(event) => changeFee(rowId, { [field]: limitedNumberText(event.target.value, value, limits) })}
        />
    );

    return (

        <div className="workspace review">

            <AppHeader organizationName={OrganizationService.getSummary(organizationId)?.name ?? ""} />

            <main className="review-page settings-page business-foundation business-capability">

                <h1 className="workspace-title review-title">
                    {/* (BACK ON THE TITLE'S ROW ON A PHONE (owner, 2026-11-29 17:42 UTC+2, phone round 11: "place the back button on the top, at the same row with the
                        Settings title. Then, remove the footing band"): its arrow beside the title, the footer's band not drawn there (global-settings.css).) */}
                    {/* (Its name "Settings", as the Menu says it: owner, 2026-11-23 17:28 UTC+2, "Change the Global Settings title to Settings".) */}
                    Settings
                    <InfoNote label="Settings" points={["The rates and limits the calculated lines use. Change one here and every line that uses it follows."]} />
                    {/* (After the title in the page's order, so the heading is named "Settings"; drawn first, at the row's left, on a phone.) */}
                    <BackButton className="back-link settings-top-back" onClick={back} />
                </h1>

                {plan && (
                    <section className="settings-section" aria-label="Financial plan" data-rail={railId("Financial plan")}>
                        {sectionTitle("Financial plan", undefined, true)}
                        <FinancialPlanSettings
                            value={plan}
                            legalEntity={legalEntity}
                            planStart={shownPlanStart}
                            onChange={changePlan}
                        />
                    </section>
                )}

                {/* THE BUSINESS STAGES (owner, 2026-10-24): the stage is the Opening Date's; how long each lasts is set here, as the Assets' useful lives are. What else there is to say stands in the "i" beside the title. */}
                <section className="settings-section" aria-label="Business stages" data-rail={railId("Business stages")}>
                    {restartBands()}
                    <h2 className="review-group-title section-band">
                        <span>Business stages</span>
                        <InfoNote
                            label="Business stages"
                            fullList
                            points={[
                                "Today: " + (STAGES.find(entry => entry.id === todayStage)?.label ?? "") + ". " + (settings.openingDate === "" ? "No Opening Date yet: set it on the Organisation tile." : stageMessages(settings.openingDate, planStartIso, new Date(), stageDurations)[0]),
                                ...LEGAL_INFO.businessStage,
                                ...STAGE_ROWS.map(row => row.label + ": " + row.meaning)
                            ]}
                        />
                    </h2>
                    <div className="settings-field" data-band={band()}>
                        <FieldLabel className="settings-label">
                            <LabelWords text="Opening Date"><InfoNote label="Opening Date" points={LEGAL_INFO.openingDate} /></LabelWords>
                        </FieldLabel>
                        <span className="settings-control"><span>{settings.openingDate === "" ? "Not set" : dayWords(settings.openingDate)}</span></span>
                        <span className="settings-hint">{settings.openingDate === "" ? "Set on the Organisation tile." : ""}</span>
                    </div>
                    <div className="settings-table-wrap">
                        <table className="settings-table settings-assets-table settings-stages-table" aria-label="Business stages">
                            <colgroup>
                                <col className="settings-col-asset" />
                                <col className="settings-col-date" />
                                <col className="settings-col-date" />
                                <col className="settings-col-life" />
                            </colgroup>
                            <thead>
                                <tr>
                                    <th scope="col">Stage</th>
                                    <th scope="col">Start</th>
                                    <th scope="col">End</th>
                                    <th scope="col" className="settings-number-column">Duration</th>
                                </tr>
                            </thead>
                            <tbody>
                                {STAGE_ROWS.map(row => {
                                    // (Planning's months are worked out, so it has no typed figure and no Reset.)
                                    const typed = row.field === "planning" ? "" : settings.stageDurations[row.field];
                                    const fallback = row.field === "planning" ? "" : defaultStageDurationTexts()[row.field];
                                    // (Each stage starts where the one before ends: Planning runs from the Plan Start to the Opening Date; the others follow it.)
                                    const opening = settings.openingDate;
                                    const ends = stageEnds(stageDurations);
                                    const window = opening === "" ? ["", ""]
                                        : row.stage === "plan" ? [planStartIso, opening]
                                        : row.stage === "launch" ? [opening, addMonthsIso(opening, ends.launching)]
                                        : row.stage === "manage" ? [addMonthsIso(opening, ends.launching), addMonthsIso(opening, ends.managing)]
                                        : [addMonthsIso(opening, ends.managing), addMonthsIso(opening, ends.growing)];
                                    return (
                                        <tr className={"settings-assets-group" + (row.stage === todayStage ? " settings-stage-current" : "")} data-band={band()} key={row.field} aria-current={row.stage === todayStage ? "true" : undefined}>
                                            <th scope="row">
                                                {row.label}
                                                <InfoNote label={row.label + " duration"} points={[row.meaning]} />
                                                {typed !== fallback && (
                                                    <RowResetButton label={"Reset " + row.label + " to " + fallback + " " + row.unit}
                                                        onClick={() => change({ stageDurations: { ...settings.stageDurations, [row.field]: fallback } })} />
                                                )}
                                            </th>
                                            <td data-label="Start">{window[0] === "" ? "" : dayWords(window[0])}</td>
                                            <td data-label="End">{window[1] === "" ? "" : dayWords(window[1])}</td>
                                            <td className="settings-number-column" data-label={"Duration (" + row.unit + ")"}>
                                                {row.field === "planning" ? <span className="settings-figure-square">{opening === "" ? "" : monthsBetweenIso(planStartIso, opening)}</span> : <NumberCell
                                                    className="settings-number"
                                                    limits={{ max: row.max, decimals: 0, unit: row.unit }}
                                                    aria-label={row.label + " duration (" + row.unit + ")"}
                                                    value={typed}
                                                    onChange={(event) => change({ stageDurations: { ...settings.stageDurations, [row.field]: limitedNumberText(event.target.value, typed, { max: row.max, decimals: 0, unit: row.unit }) } })}
                                                />}
                                                {(row.field !== "planning" || opening !== "") && <span className="settings-unit">{row.unit}</span>}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </section>

                {/* (THE ORDER OF THE WORK (owner, 2026-12-01 14:31 UTC+2: "Check the sequence, does it follow a logical or activity order?"): the plan and its stages, then
                    what the channels take (page 1, Foundation & Engagement), then what the people and the assets cost (page 2, Infrastructure & Capability), then the
                    reserve the Funding holds (page 3, Financials).) */}
                <section className="settings-section" aria-label="Channel Fee Table" data-rail={railId("Channel Fee Table")} data-anchor="channel-fees">
                    {sectionTitle("Channel Fee Table", "What each channel takes of its sales: revenue x (commission + chargeback allowance) + the fixed fee x orders. The rows shown are your Legal Entity country's, for the providers and marketplaces your subchannels and expense cards name, and the rows you add. Edit a rate once here.")}
                    <div className="settings-table-wrap">
                        <table className="settings-table settings-fee-table" aria-label="Channel Fee Table">
                            <colgroup>
                                <col className="settings-col-channel" />
                                <col className="settings-col-figure" />
                                <col className="settings-col-figure" />
                                <col className="settings-col-figure" />
                            </colgroup>
                            <thead>
                                <tr>
                                    <th scope="col">Channel</th>
                                    <th scope="col" className="settings-number-column">Commission (%)</th>
                                    <th scope="col" className="settings-number-column">{labelWithCurrency("Per order", orgCurrency)}</th>
                                    <th scope="col" className="settings-number-column">
                                        Chargebacks (%)
                                        <InfoNote label="Chargebacks" points={["A share of the channel's revenue set aside for the payments customers dispute and the provider takes back, with its fee. It is added to the commission in the fee line."]} />
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {shownFees.map((row, index) => (
                                    <tr key={row.id} data-anchor={"channel-fee-" + row.id} data-band={band()}>
                                        <td>
                                            {/* (A FEE THE APP KEEPS IS A REPORT (owner, 2026-12-09: "For the Channel Fees, in App Fees ( not added by the user), their name cells
                                                should not be editable. Their names should be as report. Also, their Notes' structure need improvement, and cannot be editable."):
                                                its name and its note are text the app fills in (Design 2, "Text the app fills in"); a row the user made keeps its cells.) */}
                                            {/* (AN APP FEE'S NOTE IN AN "i" BESIDE ITS NAME (owner, 2026-12-28 10:58 UTC+2: "Place the notes in i next to the related part"), as
                                                the Assets' groups hold theirs: what the rate covers, one point each, then the page and the day it was checked. A row the founder
                                                made keeps its name box and, under it, its note box: the founder types that note.) */}
                                            {appFees.some(entry => entry.id === row.id)
                                                ? (
                                                    <span className="legal-entity-readonly-text settings-fee-name">
                                                        {row.channel}
                                                        <InfoNote label={row.channel + " fees"} fullList points={[...channelFeePoints(row.id, row.note)]} />
                                                    </span>
                                                )
                                                : (
                                                    <>
                                                        <TextBox
                                                            className="interview-input"
                                                            aria-label={"Channel " + (index + 1)}
                                                            value={row.channel}
                                                            onChange={(event) => changeFee(row.id, { channel: event.target.value })}
                                                        />
                                                        <TextField
                                                            className="interview-input settings-fee-note"
                                                            ariaLabel={"Channel " + (index + 1) + " note"}
                                                            list={false}
                                                            value={row.note}
                                                            onChange={(next) => changeFee(row.id, { note: next })}
                                                        />
                                                    </>
                                                )}
                                            {(() => {
                                                // (A provider's row the user changed: its Reset puts back the app's rates for it; a row "Entered by you" has none to go back to.)
                                                const app = appFees.find(entry => entry.id === row.id);
                                                return app && (["channel", "commission", "fixedFee", "chargeback"] as const).some(key => (row[key] ?? "") !== (app[key] ?? "")) && (
                                                    <RowResetButton label={"Reset " + (app.channel || "this channel") + " to the app's rates"}
                                                        onClick={() => changeFee(row.id, { channel: app.channel, commission: app.commission, fixedFee: app.fixedFee, chargeback: app.chargeback })} />
                                                );
                                            })()}
                                        </td>
                                        <td className="settings-number-column" data-label="Commission (%)">{feeCell(row.id, "commission", "Channel " + (index + 1) + " commission", NUMBER_LIMITS.percent, row.commission)}</td>
                                        <td className="settings-number-column" data-label={labelWithCurrency("Per order", orgCurrency)}>{feeCell(row.id, "fixedFee", "Channel " + (index + 1) + " fixed fee", NUMBER_LIMITS.settingsMoney, row.fixedFee)}</td>
                                        <td className="settings-number-column" data-label="Chargebacks (%)">{feeCell(row.id, "chargeback", "Channel " + (index + 1) + " risk allowance", NUMBER_LIMITS.percent, row.chargeback)}</td>
                                        {/* (No x: a row goes with its channel; owner, 2026-11-15 16:37.) */}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>

                <section className="settings-section" aria-label="Rates" data-rail={railId("Royalties & commissions")}>
                    {sectionTitle("Royalties & commissions")}
                    {figureField("Royalty on sales", "The default rate. A card may set its own for its contract.", settings.royaltyRate, (next) => change({ royaltyRate: next }), NUMBER_LIMITS.percent, "%")}
                    {figureField("Affiliate network or influencer commission", "The default rate.", settings.affiliateRate, (next) => change({ affiliateRate: next }), NUMBER_LIMITS.percent, "%")}
                    {figureField("Sales agent or B2B broker commission", "The default rate.", settings.agentRate, (next) => change({ agentRate: next }), NUMBER_LIMITS.percent, "%")}
                </section>

                <section className="settings-section" aria-label="Assets" data-rail={railId("Assets")}>
                    {sectionTitle("Assets")}
                    {figureField(labelWithCurrency("Capitalisation limit", orgCurrency), ["A purchase of one unit at or above it is CapEx. Below it, OpEx.", CAPITALISATION_LIMIT_HELP[legalEntity.organisation.country.toUpperCase()] ?? CAPITALISATION_LIMIT_HELP[""]],
                        settings.capitalisationLimit || String(COUNTRY_CAPITALISATION_LIMITS[legalEntity.organisation.country.toUpperCase()] ?? ""), (next) => change({ capitalisationLimit: limitedNumberText(next, settings.capitalisationLimit, NUMBER_LIMITS.settingsMoney) }), NUMBER_LIMITS.settingsMoney)}
                    <div className="settings-table-wrap">
                        <table className="settings-table settings-assets-table" aria-label="Assets">
                            <colgroup>
                                <col className="settings-col-asset" />
                                <col className="settings-col-cost" />
                                <col className="settings-col-frequency" />
                                <col className="settings-col-life" />
                            </colgroup>
                            <thead>
                                <tr>
                                    <th scope="col">Asset</th>
                                    <th scope="col" className="settings-number-column">{labelWithCurrency("Cost", orgCurrency)}</th>
                                    <th scope="col">Charged</th>
                                    {/* (The Useful Life "i" beside the column it explains: owner, 2026-12-01 15:40 UTC+2, "Check if it is required any i".) */}
                                    <th scope="col" className="settings-number-column">
                                        Useful life (years)
                                        <InfoNote
                                            label="Useful Life"
                                            fullList
                                            points={[...USEFUL_LIFE_MEANING, "A group has one useful life in years. An asset of the group can have its own under it, and an empty one takes the group's.", ...usefulLifeGuide(feeCountry), ...usefulLifeSources(feeCountry).map(source => ({ title: "Source", source }))]}
                                        />
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {USEFUL_LIFE_CATEGORIES.filter(category => category.groups.some(groupId => assetsOf(groupId).length > 0)).map(category => (
                                    <Fragment key={category.id}>
                                        <tr className="settings-assets-category">{restartBands()}
                                            <th scope="rowgroup" colSpan={4}>
                                                {category.label}
                                            </th>
                                        </tr>
                                        {category.groups.filter(groupId => assetsOf(groupId).length > 0).map(groupId => {
                                            const group = USEFUL_LIFE_GROUPS.find(entry => entry.id === groupId)!;
                                            // (A group not typed takes the country's own life: owner, 2026-12-28 11:24 UTC+2, "C - Go on"; UsefulLifeReferences.ts.)
                                            const countryYears = defaultUsefulLife(feeCountry)[group.id] ?? "";
                                            const typedYears = settings.usefulLife[group.id] ?? "";
                                            const groupYears = typedYears || countryYears;
                                            return (
                                                <Fragment key={group.id}>
                                                    <tr className="settings-assets-group" data-band={band()}>
                                                        <th scope="row">
                                                            {group.label}
                                                            <InfoNote
                                                                label={group.label + " useful life"}
                                                                fullList
                                                                size="wide"
                                                                points={[...usefulLifeGuide(feeCountry), ...usefulLifePoints(group.id, feeCountry), ...usefulLifeSources(feeCountry).map(source => ({ title: "Source", source }))]}
                                                            />
                                                            {typedYears !== "" && typedYears !== countryYears && (
                                                                <RowResetButton label={"Reset " + group.label + " to " + countryYears + " years"}
                                                                    onClick={() => change({ usefulLife: Object.fromEntries(Object.entries(settings.usefulLife).filter(([id]) => id !== group.id)) })} />
                                                            )}
                                                        </th>
                                                        <td />
                                                        <td />
                                                        <td className="settings-number-column" data-label="Useful life (years)">
                                                            <NumberCell
                                                                className="settings-number"
                                                                limits={NUMBER_LIMITS.years}
                                                                aria-label={group.label}
                                                                value={groupYears}
                                                                onChange={(event) => change({ usefulLife: { ...settings.usefulLife, [group.id]: limitedNumberText(event.target.value, groupYears, NUMBER_LIMITS.years) } })}
                                                            />
                                                        </td>
                                                    </tr>
                                                    {assetsOf(group.id).map((slot, at) => (
                                                        <tr className="settings-assets-card" key={slot.id} data-band={band()}>
                                                            <th scope="row">
                                                                <TextLink className="settings-asset-name" title="Open its card on the Infrastructure & Capability page" onClick={() => openCardsPage(slot.id)}>
                                <span className="settings-asset-order">{(at + 1) + "."}</span>{slot.name.trim() || "Unnamed resource"}
                            </TextLink>
                                                                {slot.usefulLife !== "" && slot.usefulLife !== groupYears && (
                                                                    <RowResetButton label={"Reset " + (slot.name.trim() || "this resource") + " to its group's " + (groupYears || "useful life") + (groupYears ? " years" : "")}
                                                                        onClick={() => changeSlotLife(slot.id, "")} />
                                                                )}
                                                            </th>
                                                            {(() => {
                                                                const [amount = "", ...rest] = costText(slot.cost, orgCurrency).split(" ");
                                                                return (
                                                                    <>
                                                                        <td className="settings-number-column" data-label={labelWithCurrency("Cost", orgCurrency)}>{amount.replace(/^[^0-9-]+/, "")}</td>
                                                                        <td data-label="Charged">{rest.join(" ")}</td>
                                                                    </>
                                                                );
                                                            })()}
                                                            <td className="settings-number-column" data-label="Useful life (years)">
                                                                <NumberCell
                                                                    className="settings-number"
                                                                    limits={NUMBER_LIMITS.years}
                                                                    aria-label={(slot.name.trim() || "Resource") + " useful life in years"}
                                                                    placeholder={groupYears !== "" ? groupYears : "Years"}
                                                                    value={slot.usefulLife}
                                                                    onChange={(event) => changeSlotLife(slot.id, event.target.value.replace(/\D/g, "").slice(0, 3))}
                                                                />
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </Fragment>
                                            );
                                        })}
                                    </Fragment>
                                ))}
                                {/* THE INTANGIBLE ASSETS, as the physical ones: only the groups that hold a card, each card numbered under its group with its own years. */}
                                {AMORTISATION_GROUPS.some(group => intangiblesOf(group.usedBy).length > 0) && (
                                    <tr className="settings-assets-category">{restartBands()}
                                        <th scope="rowgroup" colSpan={4}>
                                            Intangible assets
                                            <InfoNote label="Amortisation" fullList points={[...AMORTISATION_POINTS, ...AMORTISATION_SOURCES.map(source => ({ title: "Source", source }))]} />
                                        </th>
                                    </tr>
                                )}
                                {AMORTISATION_GROUPS.filter(group => intangiblesOf(group.usedBy).length > 0).map(group => {
                                    const years = settings.amortisation[group.id] ?? "";
                                    return (
                                        <Fragment key={group.id}>
                                            <tr className="settings-assets-group" data-band={band()}>
                                                <th scope="row">
                                                    {group.label}
                                                    <InfoNote label={group.label + " amortisation"} points={[group.note]} />
                                                    {years !== (DEFAULT_AMORTISATION[group.id] ?? "") && (
                                                        <RowResetButton label={"Reset " + group.label + " to " + (DEFAULT_AMORTISATION[group.id] ?? "") + " years"}
                                                            onClick={() => change({ amortisation: { ...settings.amortisation, [group.id]: DEFAULT_AMORTISATION[group.id] ?? "" } })} />
                                                    )}
                                                </th>
                                                <td />
                                                <td />
                                                <td className="settings-number-column" data-label="Useful life (years)">
                                                    <NumberCell
                                                        className="settings-number"
                                                        limits={NUMBER_LIMITS.years}
                                                        aria-label={group.label + " amortisation in years"}
                                                        value={years}
                                                        onChange={(event) => change({ amortisation: { ...settings.amortisation, [group.id]: limitedNumberText(event.target.value, years, NUMBER_LIMITS.years) } })}
                                                    />
                                                </td>
                                            </tr>
                                            {intangiblesOf(group.usedBy).map((slot, at) => {
                                                const [amount = "", ...rest] = costText(slot.cost, orgCurrency).split(" ");
                                                return (
                                                    <tr className="settings-assets-card" key={slot.id} data-band={band()}>
                                                        <th scope="row">
                                                            <TextLink className="settings-asset-name" title="Open its card on the Infrastructure & Capability page" onClick={() => openCardsPage(slot.id)}>
                                <span className="settings-asset-order">{(at + 1) + "."}</span>{slot.name.trim() || "Unnamed resource"}
                            </TextLink>
                                                            {slot.amortisationYears !== "" && slot.amortisationYears !== years && (
                                                                <RowResetButton label={"Reset " + (slot.name.trim() || "this resource") + " to its group's " + (years || "years") + (years ? " years" : "")}
                                                                    onClick={() => changeSlotLife(slot.id, "", "amortisationYears")} />
                                                            )}
                                                        </th>
                                                        <td className="settings-number-column" data-label={labelWithCurrency("Cost", orgCurrency)}>{amount.replace(/^[^0-9-]+/, "")}</td>
                                                        <td data-label="Charged">{rest.join(" ")}</td>
                                                        <td className="settings-number-column" data-label="Useful life (years)">
                                                            <NumberCell
                                                                className="settings-number"
                                                                limits={NUMBER_LIMITS.years}
                                                                aria-label={(slot.name.trim() || "Resource") + " amortisation in years"}
                                                                placeholder={years !== "" ? years : "Years"}
                                                                value={slot.amortisationYears}
                                                                onChange={(event) => changeSlotLife(slot.id, event.target.value.replace(/\D/g, "").slice(0, 3), "amortisationYears")}
                                                            />
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </Fragment>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </section>

                <section className="settings-section" aria-label="Reserve" data-rail={railId("Reserve")}>
                    {sectionTitle("Reserve")}
                    {figureField("Startup Contingency Fund", "A share of the Total Pre-operational Budget, usually 10 to 20%. It is held when operations start. Source: NYU Entrepreneurship, The Runway Equation (2025).", settings.startupContingencyRate, (next) => change({ startupContingencyRate: next }), NUMBER_LIMITS.percent, "%")}
                    {figureField("Operational Contingency Fund", "A share of a month's OpEx, 3 to 5%, set aside each month after the launch until the target is reached. A cash set-aside, held as savings.", settings.operationalContingencyRate, (next) => change({ operationalContingencyRate: next }), NUMBER_LIMITS.percent, "%")}
                    {figureField("Target operating reserve", "Months of OpEx the Operational Contingency Fund builds up to. 3 by default. An investor may ask for 6.", settings.targetReserveMonths, (next) => change({ targetReserveMonths: next }), NUMBER_LIMITS.months, "months")}
                </section>

                {/* THE USAGE COUNTS (Research 28, s5): on unless turned off here, or answered No where it is asked first. */}
                {UsageCounts.shown() && (
                    <section className="settings-section" aria-label="Usage counts" data-rail={railId("Usage counts")}>
                        {sectionTitle("Usage counts")}
                        <div className="settings-field" data-band={band()} data-anchor={settingAnchor("Count my use anonymously")}>
                            <FieldLabel className="settings-label">
                                <LabelWords text="Count my use anonymously"><InfoNote label="Count my use anonymously" points={USAGE_COUNTS_POINTS} /></LabelWords>
                            </FieldLabel>
                            <span className="settings-control">
                                <TickBox aria-label="Count my use anonymously" checked={countsOn} onChange={(event) => { UsageCounts.setOn(event.currentTarget.checked); setCountsOn(UsageCounts.isOn()); }} />
                            </span>
                        </div>
                    </section>
                )}

            </main>

            <AppFooter onBack={back} />

        </div>

    );

}


