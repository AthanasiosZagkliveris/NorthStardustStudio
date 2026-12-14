/**
 * THE PAGE ANSWERS of the Business, Financial, Identity and Brand Systems: each hands its value to the editor of its page. One function per Answer Structure, each given the scope of the renderer (scope.ts). Split out of AnswerRenderer.tsx.
 */
import { lazy, Suspense } from "react";
import { paysAnyone } from "../../../../framework/engine/legal/LegalStarts.ts";
import BrandStyleEditor from "../BrandStyleEditor.tsx";
import LegalEntityEditor from "../LegalEntityEditor.tsx";
import FoundersProfileEditor from "../FoundersProfileEditor.tsx";
import BrandInventoryEditor from "../BrandInventoryEditor.tsx";

import { asLegalEntityValue } from "../../../../framework/engine/answers/AnswerUtils.ts";
import type { FoundersProfileValue } from "../../../../framework/engine/answers/AnswerUtils.ts";
import type { AnswerScope } from "./scope.ts";
import { segmentIdentityOf } from "../../../../framework/engine/SegmentContext.ts";

/*
 * THE BUSINESS SYSTEM'S FIVE EDITORS LOAD WHEN THEY ARE FIRST NEEDED (Research 12 s4; owner, 2026-12-14: tasks of the December 13 round left undone,
 * "make the app to run smoother and faster"). They are over two fifths of the System page's code (the page's part 850 kB -> 490 kB), so the Identity,
 * Brand and Strategy Systems open without them. `preloadBusinessEditors` fetches them once the System page has drawn, while the browser is idle,
 * so the Business System's pages are ready before they are opened; until a part arrives, its place stays empty (no spinner, no frame that moves).
 */
const loadBusinessFoundation = () => import("../BusinessFoundationEditor.tsx");
const loadBusinessEngagement = () => import("../BusinessEngagementEditor.tsx");
const loadBusinessCapability = () => import("../BusinessCapabilityEditor.tsx");
const loadFinancialFoundation = () => import("../FinancialFoundationEditor.tsx");
const loadFinancialSustainability = () => import("../FinancialSustainabilityEditor.tsx");
const BusinessFoundationEditor = lazy(loadBusinessFoundation);
const BusinessEngagementEditor = lazy(loadBusinessEngagement);
const BusinessCapabilityEditor = lazy(loadBusinessCapability);
const FinancialFoundationEditor = lazy(loadFinancialFoundation);
const FinancialSustainabilityEditor = lazy(loadFinancialSustainability);

/** Fetches the Business System's editors ahead of need (each import runs once; a failed fetch is tried again when the page is opened). */
export function preloadBusinessEditors(): void {
    for (const load of [loadBusinessFoundation, loadBusinessEngagement, loadBusinessCapability, loadFinancialFoundation, loadFinancialSustainability]) {
        load().catch(() => undefined);
    }
}

export function renderBusinessFoundation(scope: AnswerScope) {

    const { value, onChange, disabled, targetAudience, legalEntity, columnsDivider, frameTitle, showInstructions, businessStage } = scope;

    // What Identity says of who the Segment sells to (the Positioning tile's answers).
    const organisation = asLegalEntityValue(legalEntity).organisation;

    return (

        <Suspense fallback={null}>
        <BusinessFoundationEditor
            value={value}
            identity={segmentIdentityOf(organisation, businessStage)}
            showInstructions={showInstructions}
            columnsDivider={columnsDivider}
            frameTitle={frameTitle}
            asTiles
            targetAudience={targetAudience}
            onChange={onChange}
            disabled={disabled}
        />
        </Suspense>

    );

}

export function renderBusinessEngagement(scope: AnswerScope) {

    const { value, onChange, disabled, businessFoundation, onOpenBusinessFoundation, organisationCurrency, businessCapability, onOpenBusinessCapability, onChangeBusinessCapability, columnsDivider, showInstructions, legalEntity, businessStage, globalSettings, financialSustainability } = scope;

    return (

        <Suspense fallback={null}>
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
            currency={organisationCurrency}
            notTaxRegistered={asLegalEntityValue(legalEntity).tax.consumptionTaxStatus !== "yes"}
            globalSettings={globalSettings}
            financialSustainability={financialSustainability}
            asTiles
            onChange={onChange}
            disabled={disabled}
        />
        </Suspense>

    );

}

export function renderBusinessCapability(scope: AnswerScope) {

    const { value, onChange, disabled, legalEntityPrefill, businessFoundation, onOpenBusinessFoundation, organisationCurrency, legalEntityFounders, foundersProfile, legalEntity, onChangeLegalEntity, financialFoundation, openingDate, globalSettings, businessEngagement, onOpenBusinessEngagement, onOpenLegalEntity, columnsDivider, showInstructions, financialSustainability } = scope;

    return (

        <Suspense fallback={null}>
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
            onChange={onChange}
            disabled={disabled}
        />
        </Suspense>

    );

}

export function renderFinancialFoundation(scope: AnswerScope) {

    const { value, onChange, disabled, businessFoundation, onOpenBusinessFoundation, organisationCurrency, legalEntity, businessCapability, openingDate, onChangeOpeningDate, globalSettings, financialSustainability, businessEngagement, onOpenBusinessCapability, onOpenLegalEntity, columnsDivider, frameTitle, showInstructions } = scope;

    return (

        <Suspense fallback={null}>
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
        </Suspense>

    );

}

export function renderFinancialSustainability(scope: AnswerScope) {

    const { value, onChange, disabled, businessFoundation, onOpenBusinessFoundation, organisationCurrency, legalEntity, businessCapability, financialFoundation, businessEngagement, onOpenBusinessEngagement, onOpenBusinessCapability, onOpenFinancialFoundation, columnsDivider, frameTitle, showInstructions, globalSettings, openingDate } = scope;

    return (

        <Suspense fallback={null}>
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
        </Suspense>

    );

}

export function renderLegalEntity(scope: AnswerScope) {

    const { value, onChange, disabled, legalEntityPrefill, foundersProfile, onChangeFoundersProfile, openingDate, columnsDivider, frameTitle, showInstructions, businessCapability } = scope;

    return (

        <LegalEntityEditor
            value={value}
            // (Whether anyone on the payroll is paid, for the PAYE registration the app makes: Questions 10, GB10.)
            paysAnyone={paysAnyone(businessCapability)}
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

