/**
 * THE PAGE ANSWERS of the Business, Financial, Identity and Brand Systems: each hands its value to the editor of its page. One function per Answer Structure, each given the scope of the renderer (scope.ts). Split out of AnswerRenderer.tsx.
 */
import { lazy, Suspense, useLayoutEffect, useState, type ComponentType } from "react";
import { paidStaffOf, paysAnyone } from "../../../../framework/engine/legal/LegalStarts.ts";
import BrandStyleEditor from "../BrandStyleEditor.tsx";
import LegalEntityEditor from "../LegalEntityEditor.tsx";
import FoundersProfileEditor from "../FoundersProfileEditor.tsx";
import BrandInventoryEditor from "../BrandInventoryEditor.tsx";

import { asBusinessCapabilityValue, asLegalEntityValue } from "../../../../framework/engine/answers/AnswerUtils.ts";
import type { FoundersProfileValue } from "../../../../framework/engine/answers/AnswerUtils.ts";
import type { AnswerScope } from "./scope.ts";
import { segmentIdentityOf } from "../../../../framework/engine/SegmentContext.ts";
import { planStartDayOf } from "../../../../framework/engine/financial/FinancialModel.ts";
import { asGlobalSettings } from "../../../../framework/engine/GlobalSettings.ts";

/*
 * THE BUSINESS SYSTEM'S FIVE EDITORS LOAD WHEN THEY ARE FIRST NEEDED (Research 12 s4; owner, 2026-12-14: tasks of the December 13 round left undone,
 * "make the app to run smoother and faster"). They are over two fifths of the System page's code (the page's part 850 kB -> 490 kB), so the Identity,
 * Brand and Strategy Systems open without them. `preloadBusinessEditors` fetches them once the System page has drawn, while the browser is idle,
 * so the Business System's pages are ready before they are opened; until a part arrives, its place stays empty (no spinner, no frame that moves).
 */
/*
 * NO RAIL BEFORE ITS PAGE (owner, 2026-12-17: on the first open of the Business System "for a second it shows the old bullet rail, at the lower part of the
 * master tile. But only the bullets"): while a part waits for its code, the page has no frame for its rails to stand by, so they would show bare, without their
 * tab, where no frame puts them. The mark below stands on the page from the moment the part waits until the rails have placed themselves by the part as drawn
 * (two frames after it arrives: the page's measures, then the rails'); bullet-rail.css hides the page's rails while it is there.
 */
const WAITING = <span className="page-part-waiting" hidden />;

/** Drawn with a part that had to wait for its code: once the part is on the page, the page's measures are taken again, and the rails shown once they have followed. */
function Arrived() {
    const [placed, setPlaced] = useState(false);
    useLayoutEffect(() => {
        let frame = window.requestAnimationFrame(() => {
            window.dispatchEvent(new Event("tiles-fit"));
            frame = window.requestAnimationFrame(() => {
                frame = window.requestAnimationFrame(() => setPlaced(true));
            });
        });
        return () => window.cancelAnimationFrame(frame);
    }, []);
    return placed ? null : WAITING;
}

/** One editor that loads when first needed: once its code has arrived (by `preloadBusinessEditors` or a first draw), it draws at once without suspending. */
export function loadedWhenNeeded<P extends object>(load: () => Promise<{ default: ComponentType<P> }>) {
    let loaded: ComponentType<P> | null = null;
    const fetch = () => load().then((part) => { loaded = part.default; return part; });
    const Waiting = lazy(fetch);
    function Part(props: P) {
        const [Editor] = useState<ComponentType<P>>(() => loaded ?? Waiting);
        // (A part that arrived late tells the page it changed, as the tiles do once they fit (SectionTiles, "tiles-fit"): Back, the arrows and the rails
        // place themselves again on the page as it now stands.)
        return <Suspense fallback={WAITING}><Editor {...props} />{Editor === Waiting && <Arrived />}</Suspense>;
    }
    return { Part, fetch };
}

const businessFoundation = loadedWhenNeeded(() => import("../BusinessFoundationEditor.tsx"));
const businessEngagement = loadedWhenNeeded(() => import("../BusinessEngagementEditor.tsx"));
const businessCapability = loadedWhenNeeded(() => import("../BusinessCapabilityEditor.tsx"));
const financialFoundation = loadedWhenNeeded(() => import("../FinancialFoundationEditor.tsx"));
const financialSustainability = loadedWhenNeeded(() => import("../FinancialSustainabilityEditor.tsx"));
const BusinessFoundationEditor = businessFoundation.Part;
const BusinessEngagementEditor = businessEngagement.Part;
const BusinessCapabilityEditor = businessCapability.Part;
const FinancialFoundationEditor = financialFoundation.Part;
const FinancialSustainabilityEditor = financialSustainability.Part;

/** Fetches the Business System's editors ahead of need (each import runs once; a failed fetch is tried again when the page is opened). Tests await it before drawing a Business page. */
export function preloadBusinessEditors(): Promise<void> {
    const parts = [businessFoundation, businessEngagement, businessCapability, financialFoundation, financialSustainability];
    return Promise.all(parts.map((part) => part.fetch().catch(() => undefined))).then(() => undefined);
}

export function renderBusinessFoundation(scope: AnswerScope) {

    const { value, onChange, disabled, targetAudience, legalEntity, columnsDivider, frameTitle, showInstructions, businessStage, businessCapability, onChangeBusinessCapability, onChangeLegalEntity, sessionMinimums, onOpenLegalEntity, globalSettings, financialFoundation } = scope;

    // What Identity says of who the Segment sells to (the Positioning tile's answers).
    const organisation = asLegalEntityValue(legalEntity).organisation;

    return (

        <BusinessFoundationEditor
            value={value}
            identity={segmentIdentityOf(organisation, businessStage)}
            showInstructions={showInstructions}
            columnsDivider={columnsDivider}
            frameTitle={frameTitle}
            asTiles
            targetAudience={targetAudience}
            offeringFacts={{ capability: businessCapability, onChangeCapability: onChangeBusinessCapability, legalEntity: legalEntity ? asLegalEntityValue(legalEntity) : undefined, onChangeLegalEntity, onOpenLegalEntity, sessionMinimums, madeDates: { planStart: planStartDayOf(financialFoundation, asGlobalSettings(globalSettings).openingDate, asBusinessCapabilityValue(businessCapability), asLegalEntityValue(legalEntity)), opening: asGlobalSettings(globalSettings).openingDate } }}
            onChange={onChange}
            disabled={disabled}
        />

    );

}

export function renderBusinessEngagement(scope: AnswerScope) {

    const { value, onChange, disabled, businessFoundation, onOpenBusinessFoundation, organisationCurrency, businessCapability, onOpenBusinessCapability, onChangeBusinessCapability, onOpenFinancialFoundation, columnsDivider, showInstructions, legalEntity, businessStage, globalSettings, financialFoundation } = scope;

    return (

        <BusinessEngagementEditor
            identity={segmentIdentityOf(asLegalEntityValue(legalEntity).organisation, businessStage)}
            value={value}
            showInstructions={showInstructions}
            columnsDivider={columnsDivider}
            foundation={businessFoundation}
            onOpenFoundation={onOpenBusinessFoundation}
            capability={businessCapability}
            onChangeCapability={onChangeBusinessCapability}
            onOpenCapability={onOpenBusinessCapability}
            onOpenFinancialFoundation={onOpenFinancialFoundation}
            currency={organisationCurrency}
            globalSettings={globalSettings}
            planStartDay={planStartDayOf(financialFoundation, asGlobalSettings(globalSettings).openingDate, asBusinessCapabilityValue(businessCapability), asLegalEntityValue(legalEntity))}
            asTiles
            onChange={onChange}
            disabled={disabled}
        />

    );

}

export function renderBusinessCapability(scope: AnswerScope) {

    const { value, onChange, disabled, legalEntityPrefill, businessFoundation, onOpenBusinessFoundation, organisationCurrency, legalEntityFounders, foundersProfile, legalEntity, onChangeLegalEntity, financialFoundation, openingDate, globalSettings, businessEngagement, onOpenBusinessEngagement, onChangeBusinessEngagement, onOpenLegalEntity, columnsDivider, showInstructions, financialSustainability } = scope;

    return (

        <BusinessCapabilityEditor
            value={value}
            showInstructions={showInstructions}
            columnsDivider={columnsDivider}
            foundation={businessFoundation}
            onOpenFoundation={onOpenBusinessFoundation}
            organisationCurrency={organisationCurrency}
            legalEntityFounders={legalEntityFounders}
            legalExpenses={legalEntity?.expenses}
            onOpenLegalEntity={onOpenLegalEntity}
            legalEntity={legalEntity}
            onChangeLegalEntity={onChangeLegalEntity}
            legalEntityPrefill={legalEntityPrefill}
            foundersProfile={foundersProfile}
            engagement={businessEngagement}
            financialFoundation={financialFoundation}
            openingDate={openingDate}
            globalSettings={globalSettings}
            financialSustainability={financialSustainability}
            onOpenEngagement={onOpenBusinessEngagement}
            onChangeEngagement={onChangeBusinessEngagement}
            onChange={onChange}
            disabled={disabled}
        />

    );

}

export function renderFinancialFoundation(scope: AnswerScope) {

    const { value, onChange, disabled, businessFoundation, onOpenBusinessFoundation, organisationCurrency, legalEntity, businessCapability, openingDate, onChangeOpeningDate, globalSettings, financialSustainability, businessEngagement, onOpenBusinessCapability, onOpenLegalEntity, columnsDivider, frameTitle, showInstructions } = scope;

    return (

        <FinancialFoundationEditor
            value={value}
            showInstructions={showInstructions}
            frameTitle={frameTitle}
            columnsDivider={columnsDivider}
            foundation={businessFoundation}
            capability={businessCapability}
            legalEntity={legalEntity}
            sustainability={financialSustainability}
            engagement={businessEngagement}
            currency={organisationCurrency}
            openingDate={openingDate}
            globalSettings={globalSettings}
            onChangeOpeningDate={onChangeOpeningDate}
            onOpenFoundation={onOpenBusinessFoundation}
            onOpenCapability={onOpenBusinessCapability}
            onOpenLegalEntity={onOpenLegalEntity}
            onChange={onChange}
            disabled={disabled}
        />

    );

}

export function renderFinancialSustainability(scope: AnswerScope) {

    const { value, onChange, disabled, businessFoundation, onOpenBusinessFoundation, organisationCurrency, legalEntity, businessCapability, financialFoundation, businessEngagement, onOpenBusinessEngagement, onOpenBusinessCapability, onOpenFinancialFoundation, columnsDivider, frameTitle, showInstructions, globalSettings, openingDate } = scope;

    return (

        <FinancialSustainabilityEditor
            value={value}
            showInstructions={showInstructions}
            frameTitle={frameTitle}
            columnsDivider={columnsDivider}
            foundation={businessFoundation}
            capability={businessCapability}
            financialFoundation={financialFoundation}
            engagement={businessEngagement}
            legalEntity={legalEntity}
            currency={organisationCurrency}
            onOpenFoundation={onOpenBusinessFoundation}
            onOpenFinancialFoundation={onOpenFinancialFoundation}
            onOpenEngagement={onOpenBusinessEngagement}
            onOpenCapability={onOpenBusinessCapability}
            globalSettings={globalSettings}
            openingDate={openingDate}
            onChange={onChange}
            disabled={disabled}
        />

    );

}

export function renderLegalEntity(scope: AnswerScope) {

    const { value, onChange, disabled, legalEntityPrefill, foundersProfile, onChangeFoundersProfile, openingDate, columnsDivider, frameTitle, showInstructions, businessCapability, consumptionTaxLine } = scope;

    return (

        <LegalEntityEditor
            value={value}
            // (Whether anyone on the payroll is paid, for the PAYE registration the app makes: Questions 10, GB10.)
            paysAnyone={paysAnyone(businessCapability)}
            // (Whether a member of staff is paid: the employer registration of every legal form, Questions 19 s4.28.)
            paysStaff={paidStaffOf(businessCapability).length > 0}
            consumptionTaxLine={consumptionTaxLine}
            prefill={legalEntityPrefill}
            foundersProfile={foundersProfile}
            onChangeFoundersProfile={onChangeFoundersProfile as ((value: FoundersProfileValue) => void) | undefined}
            openingDate={openingDate}
            columnsDivider={columnsDivider}
            frameTitle={frameTitle}
            showInstructions={showInstructions}
            asTiles
            onChange={onChange}
            disabled={disabled}
        />

    );

}

export function renderFoundersProfile(scope: AnswerScope) {

    const { value, onChange, disabled, legalEntityFounders, onOpenLegalEntity, columnsDivider, frameTitle, showInstructions } = scope;

    return (

        <FoundersProfileEditor
            value={value}
            legalEntityFounders={legalEntityFounders}
            onOpenLegalEntity={onOpenLegalEntity}
            columnsDivider={columnsDivider}
            frameTitle={frameTitle}
            showInstructions={showInstructions}
            asTiles
            onChange={onChange}
            disabled={disabled}
        />

    );

}

export function renderBrandStyle(scope: AnswerScope) {

    const { value, onChange, disabled, columnNumberOffset, columnsDivider, frameTitle, showInstructions } = scope;

    return (

        <BrandStyleEditor
            value={value}
            startNumber={(columnNumberOffset ?? 0) + 1}
            columnsDivider={columnsDivider}
            frameTitle={frameTitle}
            showInstructions={showInstructions}
            asTiles
            onChange={onChange}
            disabled={disabled}
        />

    );

}

export function renderBrandInventory(scope: AnswerScope) {

    const { value, onChange, disabled, columnNumberOffset, columnsDivider, showInstructions } = scope;

    return (

        <BrandInventoryEditor
            value={value}
            startNumber={(columnNumberOffset ?? 0) + 1}
            columnsDivider={columnsDivider}
            showInstructions={showInstructions}
            asTiles
            onChange={onChange}
            disabled={disabled}
        />

    );

}

