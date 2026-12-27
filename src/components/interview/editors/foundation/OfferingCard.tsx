import CardBody from "../../cards/CardBody.tsx";
/**
 * ONE OFFERING CARD (Questions 16): its Type, then its six boxes in two sections (Description; Terms & Service), each box asking its questions in bands over its Notes.
 * One part of useFoundationSubsections (moved out whole on 2026-11-09, no change of behaviour): what it reads of the Segment and of the page comes in as `scope`.
 */
import { Fragment, ReactNode } from "react";
import { BUSINESS_OFFERING_CATEGORIES, BusinessCustomerSegmentValue, BusinessOfferingValue, businessSegmentFunctionalItems } from "../../../../framework/engine/answers/AnswerUtils.ts";
import { BusinessEmpty, BusinessRemove, BusinessTicks } from "../../cards/BusinessCardFields.tsx";
import EyeButton from "../../../controls/EyeButton.tsx";
import AddButton from "../../../controls/AddButton.tsx";
import RadioChoice from "../../../controls/RadioChoice.tsx";
import FittingRadioChoice from "./FittingRadioChoice.tsx";
import { OFFERING_BOX_QUESTIONS, OFFERING_QUESTIONS, offeringChoose, type OfferingAnswers, type OfferingContext, type OfferingQuestionId, offeringAsks, offeringFormOf, offeringInSessions, offeringInfo, offeringOptionsWith, offeringReachNote, offeringWho } from "../../../../framework/engine/choices/OfferingQuestions.ts";
import CardNameInput from "../../cards/CardNameInput.tsx";
import { type SegmentQuestion, segmentRowChoice } from "../../../../framework/engine/choices/SegmentQuestions.ts";
import { summaryText } from "../../cards/cardSummary.ts";
import OptionPicker from "../../fields/OptionPicker.tsx";
import NumberedListInput from "../../fields/NumberedListInput.tsx";
import { writtenInNames, writtenInRows } from "../../../../framework/engine/choices/SegmentQuestions.ts";
import { CATEGORY_OTHER, SUBSECTIONS } from "./shared.tsx";
import NumberCell from "../../../controls/NumberCell.tsx";
import HoursCell from "../../../controls/HoursCell.tsx";
import { HOURS_LIMITS } from "../../../controls/hoursInput.ts";
import TextLink from "../../fields/TextLink.tsx";
import { NUMBER_LIMITS, limitedNumberText } from "../../fields/numberInput.ts";
import { asBusinessCapabilityValue } from "../../../../framework/engine/answers/AnswerBusinessCapability.ts";
import { NEW_WORKSHOP, chosenWorkshop, withWorkshopChosen, workshopsOf } from "../../../../framework/engine/capability/workshopChoice.ts";
import { createDelivery, type DeliveryValue } from "../../../../framework/engine/DemandCapacity.ts";
import { KIND_WORDS, SCHEME_EDITIONS, fittingCodes, kindFitsCodes, offeringKindOf, offeringOrder } from "../../../../framework/engine/legal/OfferingActivities.ts";
import { schemeKeyOf } from "../../../../framework/engine/ActivityClassification.ts";
import { COMPANY_FORM } from "../../../../framework/engine/legal/LegalFacts.ts";
import { raisedFewest, settledParticipants } from "../../../../framework/engine/financial/sessionMinimum.ts";

/** The countries that measure the road in miles: the rest in km (Travels up to). */
const MILES_COUNTRIES: readonly string[] = ["GB", "US"];

/** The "i" of a class's or event's facts (Questions 16, Classes & events; owner, 2026-12-18 14:36 and 14:49 UTC+2). */
const CLASS_HELP = {
    // (Owner, 23:12 UTC+2: "When the least number or participants is defined, this information could in the min i"; 2026-12-19 01:12 UTC+2: the rule for the cell
    // -- never 0, never more than the Max -- is not advice to the user, so it is not said.)
    fewest: ["The plan counts the average of the Min and the Max."]
};
import { mostParticipantsHelp } from "../../../../framework/engine/legal/RoomCapacity.ts";
import type { FoundationCardScope } from "./useFoundationSubsections.tsx";

/** What is in it? (Questions 16, O25): a pack's items, one row each. */
const PACK_HELP = ["Each item in one pack and how many of it, such as 4 candles and 1 box of matches.", "Press + to add another item."];

/** `read`: the Segment's functional needs, and each Offering's context and answers as the cards show them (the Value Proposition reads them too). */
/** An Offering switched off with its eye stands after the counted ones, its number carrying on (owner, 2026-12-27: it stays in its box, grey): the Segment's Offerings in that order. */
export function offeringsInOrder<T extends { inactive?: boolean }>(offerings: readonly T[]): T[] {
    return [...offerings.filter(offering => offering.inactive !== true), ...offerings.filter(offering => offering.inactive === true)];
}

/** What its eye says while it is the last Offering counted (Design 2 s8, "An Offering switched off"). */
const LAST_COUNTED = "The plan keeps at least one Offering.";

/**
 * THE EYE OF AN OFFERING (countedOfferings.ts; owner, 2026-12-27), on its tile and on its card: switched off, every other page, total and document reads the
 * business without it, and its card stays here, grey, to switch back on. The last Offering counted cannot be switched off (his rule: at least one Offering is ready
 * by the Opening Date).
 */
export function offeringEye(foundation: { segments: readonly { offerings: readonly BusinessOfferingValue[] }[] }, segment: BusinessCustomerSegmentValue, segmentIndex: number, offering: BusinessOfferingValue, number: number, disabled: boolean,
    updateSegment: (index: number, patch: Partial<BusinessCustomerSegmentValue>) => void): { label: string; off: boolean; disabled: boolean; title: string; onToggle: () => void } {
    const off = offering.inactive === true;
    const last = !off && foundation.segments.flatMap(entry => entry.offerings).filter(entry => entry.inactive !== true).length <= 1;
    const label = "Include Offering " + number + (offering.name.trim() ? ": " + offering.name.trim() : "") + " in the plan";
    return {
        label,
        off,
        disabled: disabled || last,
        title: last ? label + ". " + LAST_COUNTED : label,
        onToggle: () => updateSegment(segmentIndex, {
            offerings: segment.offerings.map(entry => {
                if (entry.id !== offering.id) {
                    return entry;
                }
                const { inactive: _inactive, ...rest } = entry;
                return off ? rest : { ...rest, inactive: true };
            })
        })
    };
}

export function offeringCard(scope: FoundationCardScope, offering: BusinessOfferingValue, index: number, read: { needs: ReturnType<typeof businessSegmentFunctionalItems>; offeringContext: (offering: BusinessOfferingValue) => OfferingContext; offeringAnswers: readonly OfferingAnswers[] }): ReactNode {

    const { card, description, disabled, foundation, groupFold, identity, labelled, offeringFacts, segment, segmentIndex, segmentPath, updateSegment } = scope;
    const eye = offeringEye(foundation, segment, segmentIndex, offering, index + 1, disabled, updateSegment);
    const { needs, offeringContext, offeringAnswers } = read;
    const country = offeringFacts?.legalEntity?.organisation.country ?? identity?.country ?? "";
    const activities = offeringFacts?.legalEntity?.organisation.activities ?? [];
    const codes = offeringFacts?.legalEntity ? activities.map(activity => activity.code) : identity?.activityCodes ?? [];
    // (THE TYPES IN THE ORDER THE IDENTITY GIVES (G3, 2026-12-18): those the activity codes fit first; where only one fits, it is the start, saved with the first change.)
    const order = offeringOrder(country, codes, offering.category);
    const typeStart = offering.category === "" ? order.typeStart ?? "" : "";

    const change = (
        patch: Partial<BusinessOfferingValue>
    ) => updateSegment(segmentIndex, {
        offerings: segment.offerings.map(
            (candidate, position) => position === index
                ? { ...candidate, ...(typeStart && patch.category === undefined ? { category: typeStart } : {}), ...patch }
                : candidate
        )
    });

    // (A CLASS'S OR EVENT'S FACTS ARE KEPT ON ITS DELIVERY CARD (Capacity & Delivery reads them: the hours, the sessions a month, the equipment), asked here.)
    const capability = offeringFacts?.capability !== undefined ? asBusinessCapabilityValue(offeringFacts.capability) : null;
    const delivery: DeliveryValue = capability?.delivery[offering.id] ?? createDelivery();
    const changeDelivery = (patch: Partial<DeliveryValue>) => {
        if (capability && offeringFacts?.onChangeCapability) {
            offeringFacts.onChangeCapability({ ...capability, delivery: { ...capability.delivery, [offering.id]: { ...delivery, ...patch } } });
        }
    };
    const least = offeringFacts?.sessionMinimums?.[offering.id];

    return card(
        {
            kind: "Offering",
            ariaPrefix: segmentPath,
            number: index + 1,
            name: offering.name,
            onName: (next) => change({ name: next }),
            key: offering.id,
            summary: summaryText(
                offering.category === CATEGORY_OTHER
                    ? offering.categoryOther
                    : offering.category,
                (() => {
                    // The items ticked, each once (the same words on two Profiles are one item, ticked by both ids).
                    const count = needs.filter(item => item.ids.some(id => offering.needsAddressed.includes(id))).length;
                    return count ? count + (count === 1 ? " need" : " needs") : "";
                })()
            ),
            // What kind of thing it is, before what it is for: an Offering is a product, a service or both, and that frames everything asked after it. Under the name, from its box's edge.
            headRow: labelled(
                "Type",
                <OptionPicker
                    label={segmentPath + ", Offering " + (index + 1) + " type"}
                    hug
                    options={offering.category === CATEGORY_OTHER ? [...order.types, CATEGORY_OTHER] : order.types.filter(type => (BUSINESS_OFFERING_CATEGORIES as readonly string[]).includes(type))}
                    disabled={disabled}
                    value={offering.category || typeStart}
                    onChange={(next) => {
                        // (A Type chosen again settles what was read from before 2026-12-18: the Hybrid's and the food's Review items go.)
                        const { wasHybrid: _hybrid, wasFood: _food, ...rest } = offering;
                        updateSegment(segmentIndex, {
                            offerings: segment.offerings.map((candidate, position) => position === index
                                ? { ...rest, category: next, categoryOther: next === CATEGORY_OTHER ? offering.categoryOther : "" }
                                : candidate)
                        });
                    }}
                />
            ),
            frozen: eye.off,
            // (THE EYE BEFORE THE x, the head's one live control while the card is off: the x is frozen with the rest until it is back on.)
            actions: <>
                <EyeButton off={eye.off} disabled={eye.disabled} aria-label={eye.label} title={eye.title} onClick={eye.onToggle} />
                {segment.offerings.length > 1 && (
                    <BusinessRemove
                        what={"Offering " + (index + 1)}
                        disabled={disabled || eye.off}
                        onRemove={() => updateSegment(segmentIndex, {
                            offerings: segment.offerings.filter((_candidate, position) => position !== index)
                        })}
                    />
                )}
            </>
        },
        <>

            {/* The six Description boxes (Questions 16; owner, 2026-11-07), as the Profile's and the Competitor's: each asks its questions, one band each
                (one question per band, O3b too), then its optional Notes, the box's saved text. A starting value shows until changed. */}
            {(() => {
                const context = offeringContext(offering);
                /* The FUNCTIONAL needs typed into this Segment's own Profiles, more than one selectable: tick boxes, because the choice is a set. Functional only: an
                   Offering is the practical thing that gets a job done; how the customer wants to feel about it, and to be seen for it, is what the Value Proposition
                   answers, and those two are shown there. Its band opens the Customer Benefit box, before O8 and O4 (owner, 2026-11-08, P6). */
                const needsBand = (
                    <CardBody parts={[{ pair: true, fullList: true, field: "Functional Needs Addressed", control: <>
                        {needs.length === 0 ? (
                            <BusinessEmpty>
                                Add Functional Needs to a Customer
                                Profile first, then choose them here.
                            </BusinessEmpty>
                        ) : (
                            <div className="radio-choice legal-entity-radio-stack" role="group" aria-label="Functional Needs Addressed">
                                {/* Ticked by the items' ids (owner, 2026-11-07), so editing an item's words on the Profile keeps the tick. */}
                                <BusinessTicks
                                    name={segmentPath + ", Offering " + (index + 1) + " Functional Needs Addressed"}
                                    disabled={disabled}
                                    options={needs.map(item => ({ id: item.ids[0], label: item.text }))}
                                    chosen={needs.filter(item => item.ids.some(id => offering.needsAddressed.includes(id))).map(item => item.ids[0])}
                                    onChange={(next) => {
                                        const itemIds = new Set(needs.flatMap(item => item.ids));
                                        change({
                                            needsAddressed: [
                                                ...offering.needsAddressed.filter(entry => !itemIds.has(entry)),
                                                ...needs.filter(item => next.includes(item.ids[0])).flatMap(item => item.ids)
                                            ]
                                        });
                                    }}
                                />
                            </div>
                        )}
                    </> }]} />
                );
                const shown = offeringAnswers[index];
                const whose = segmentPath + ", Offering " + (index + 1);
                const name = offering.name.trim() || "This Offering";
                // (THE OFFERING AGAINST THE ACTIVITY CODES (G8; owner, 2026-12-18 14:49 UTC+2: "detect and require changes"): where none of the Organisation's codes covers
                // its Type or group, a warning with the codes that would, and a button that adds the one chosen; the Offering counts incomplete until then.)
                const type = offering.category || typeStart;
                const group = offeringFormOf({ category: type, questions: shown }) === "classes" ? "classes" : undefined;
                const kind = offeringKindOf(type, group);
                const fits = kindFitsCodes(country, codes, type, group);
                const offered = kind && !fits ? fittingCodes(country, kind, codes) : [];
                const company = COMPANY_FORM.test(offeringFacts?.legalEntity?.organisation.legalForm ?? "");
                const addCode = (code: string) => {
                    const legal = offeringFacts?.legalEntity;
                    if (legal && offeringFacts?.onChangeLegalEntity && activities.length < 4) {
                        offeringFacts.onChangeLegalEntity({ ...legal, organisation: { ...legal.organisation, activities: [...activities, { code, edition: SCHEME_EDITIONS[schemeKeyOf(country)] }] } });
                    }
                };
                const activityBand = kind && !fits && (
                    <CardBody key="activities" parts={[{ pair: true, fullList: true, field: "Your activities", control: <>
                        <p className="business-foundation-tick-note business-segment-settled" role="alert">
                            {name + " is " + KIND_WORDS[kind].is + ", and your activities have no " + KIND_WORDS[kind].code + " code. Add one that covers it."
                                + (country === "GB" && company ? " Companies House takes the change with your next confirmation statement." : "")}
                        </p>
                        {activities.length >= 4
                            ? <p className="business-foundation-tick-note">{"Your Organisation has four activities, the most it can have: replace one "}{offeringFacts?.onOpenLegalEntity ? <TextLink onClick={() => offeringFacts.onOpenLegalEntity?.()}>on the Organisation card</TextLink> : "on the Organisation card"}.</p>
                            : (
                                <ul className="business-foundation-tick-note">
                                    {offered.map(entry => (
                                        <li key={entry.code}>
                                            <TextLink disabled={disabled || !offeringFacts?.onChangeLegalEntity} onClick={() => addCode(entry.code)}>{"Add " + entry.code + " " + entry.title}</TextLink>
                                        </li>
                                    ))}
                                </ul>
                            )}
                    </> }]} />
                );
                // (CLASSES & EVENTS (G2; owner, 2026-12-18 14:36 and 14:49 UTC+2): what kind it is, the participants (16:13 UTC+2: "Make participants as subsection
                // with min and max only in the same line": the Min, never under what covers a session's costs, beside the Max; the plan counts their average), and how
                // long one lasts.)
                const number = (label: string, key: "sessionLeast" | "perSession" | "sessionHours" | "courseSessions", info: readonly string[] | undefined, placeholder: string, value: string, onBlur?: () => void, side = true) => (
                    <CardBody key={key} parts={[{ field: label, ...(info ? { info: [...info] } : {}), ...(side ? { side: true } : {}), by: "business", control: <>
                        {key === "sessionHours" ? (
                            <HoursCell
                                maxHours={HOURS_LIMITS.month}
                                className="delivery-number"
                                aria-label={whose + " " + label.toLowerCase()}
                                disabled={disabled || !offeringFacts?.onChangeCapability}
                                value={value}
                                onChange={(next) => changeDelivery({ sessionHours: next })}
                                onBlur={onBlur}
                            />
                        ) : (
                        <NumberCell
                            limits={NUMBER_LIMITS.atOnce}
                            className="delivery-number"
                            aria-label={whose + " " + (side ? "" : "participants ") + label.toLowerCase()}
                            placeholder={placeholder}
                            disabled={disabled || !offeringFacts?.onChangeCapability}
                            value={value}
                            onChange={(event) => changeDelivery({ [key]: limitedNumberText(event.target.value, delivery[key] ?? "", NUMBER_LIMITS.atOnce) })}
                            onBlur={onBlur}
                        />
                        )}
                    </> }]} />
                );
                const fewestShown = raisedFewest(delivery.sessionLeast, least);
                // (The Min and the Max kept in order as either is left: settledParticipants.)
                const settle = (left: "min" | "max") => {
                    const next = settledParticipants(delivery.sessionLeast, delivery.perSession, least, left);
                    if (next.min !== delivery.sessionLeast || next.max !== delivery.perSession) {
                        changeDelivery({ sessionLeast: next.min, perSession: next.max });
                    }
                };
                // (A SESSION OR A COURSE (the plan "Offering cards", section 12): its participants and how long one lasts, and a course its sessions.)
                const classBands = type === "Service" && offeringInSessions(shown) ? [
                    // (PARTICIPANTS ON THE CARD'S GRID (owner, 2026-12-19 01:15 UTC+2: "Are you sure this is the design's system alignment?"; Design 2 s4, "One grid in a
                    // floated card" and "Rows that keep their own layout": side by side, each label over its cell): the subsection's name in the label column, Min's
                    // cell on the XS column (172, where Duration's is) and Max's on the Date column's edge (264), each with its label and "i" above it.)
                    <CardBody key="participants" parts={[{ field: "Participants", side: true, by: "business", control: <div className="offering-participants">
                        {number("Min", "sessionLeast", least !== undefined ? ["At least " + least + ": fewer would not cover a session's costs (Cost of each Offering).", ...CLASS_HELP.fewest] : [...CLASS_HELP.fewest], "e.g. 4", fewestShown,
                            () => settle("min"), false)}
                        {number("Max", "perSession", mostParticipantsHelp(country), "e.g. 8", delivery.perSession, () => settle("max"), false)}
                    </div> }]} />,
                    number("Duration (hr)", "sessionHours", undefined, "e.g. 4", delivery.sessionHours),
                    ...(shown.o25?.[0] === "course" ? [number("Sessions in the course", "courseSessions", ["Each customer comes to all of them: the plan counts the hours of every session for each sale."], "e.g. 6", delivery.courseSessions ?? "")] : [])
                ] : [];
                // (A PACK, SET OR KIT (Questions 16, O25; owner, 2026-12-22 23:48 UTC+2: "Place the number cell and the name next to each other. Also a kit could have
                // different item in different amounts, so add a + control next to that row"): one row an item, its name and how many beside it, the "+" in the first row's
                // x column and an x in the others (the Team rows' part, Design 2 s27, as the machine card's utility rows).)
                const packRows = offering.packItems && offering.packItems.length > 0 ? offering.packItems : [{ item: "", count: "" }];
                const setPackRows = (next: { item: string; count: string }[]) => change({ packItems: next });
                const packBands = type === "Physical product" && shown.o25?.[0] === "pack" ? [
                    <CardBody key="pack-items" parts={[{ field: "What is in it?", info: PACK_HELP, by: "business", control: (
                        <div className="business-capability-performers business-capability-resource-rows">
                            {packRows.map((row, position) => (
                                <div className="business-capability-performer business-capability-resource-row offering-pack-row" key={position}>
                                    <CardNameInput ariaLabel={whose + " item " + (position + 1) + " in the pack"} placeholder={position === 0 ? "e.g. Candle" : "Item"} disabled={disabled}
                                        value={row.item} onChange={(next) => setPackRows(packRows.map((entry, at) => at === position ? { ...entry, item: next } : entry))} />
                                    <NumberCell
                                        limits={NUMBER_LIMITS.atOnce}
                                        className="business-capability-people"
                                        aria-label={whose + " how many of item " + (position + 1) + " in the pack"}
                                        placeholder={position === 0 ? "e.g. 2" : "0"}
                                        disabled={disabled}
                                        value={row.count}
                                        onChange={(event) => setPackRows(packRows.map((entry, at) => at === position ? { ...entry, count: limitedNumberText(event.target.value, entry.count, NUMBER_LIMITS.atOnce) } : entry))}
                                    />
                                    {position > 0
                                        ? <BusinessRemove cell what={whose + " item " + (position + 1)} disabled={disabled} onRemove={() => setPackRows(packRows.filter((_, at) => at !== position))} />
                                        : <AddButton shape="box" small aria-label={whose + " add an item to the pack"} title="Add item" disabled={disabled || packRows.some(entry => entry.item.trim() === "")}
                                            onClick={() => setPackRows([...packRows, { item: "", count: "" }])} />}
                                </div>
                            ))}
                        </div>
                    ) }]} />
                ] : [];
                // (AFTER A FREE TRIAL (the plan, section 11): its days; the Sales Forecast counts paying customers from its end.)
                const trialBand = shown.o30?.[0] === "trial" && (
                    <CardBody key="trial" parts={[{ field: "Free trial (days)", side: true, by: "business", control: <>
                        <NumberCell
                            limits={NUMBER_LIMITS.atOnce}
                            className="delivery-number"
                            aria-label={whose + " free trial in days"}
                            placeholder="e.g. 14"
                            disabled={disabled}
                            value={offering.trialDays ?? ""}
                            onChange={(event) => change({ trialDays: limitedNumberText(event.target.value, offering.trialDays ?? "", NUMBER_LIMITS.atOnce) })}
                        />
                    </> }]} />
                );
                // (TRAVELS UP TO (G4): a Service given at their home or site (Where?), how far you go, in miles or km by the country.)
                const miles = MILES_COUNTRIES.includes(country);
                const travelBand = type === "Service" && (shown.o29w ?? []).includes("theirs") && (
                    <CardBody key="travels" parts={[{ field: "Travels up to (" + (miles ? "miles" : "km") + ")", side: true, by: "business", control: <>
                        <NumberCell
                            limits={NUMBER_LIMITS.atOnce}
                            className="delivery-number"
                            aria-label={whose + " travels up to, in " + (miles ? "miles" : "km")}
                            placeholder="e.g. 25"
                            disabled={disabled}
                            value={offering.travelsUpTo ?? ""}
                            onChange={(event) => change({ travelsUpTo: limitedNumberText(event.target.value, offering.travelsUpTo ?? "", NUMBER_LIMITS.atOnce) })}
                        />
                    </> }]} />
                );
                // (WHICH WORKSHOP? (the Offering-made cards plan, step 4): a product you make yourself, where the Organisation already holds a Workshop & Storage card,
                // says which one it is made in, or A new one; the answer is that card's Offerings tick (workshopChoice.ts).)
                const workshops = capability ? workshopsOf(capability) : [];
                const workshopBand = capability && offeringFacts?.onChangeCapability && type === "Physical product" && (shown.o26 ?? [])[0] === "make"
                    && (shown.o26m ?? [])[0] !== "other" && workshops.length > 0 && (
                    <CardBody key="workshop" parts={[{ pair: true, fullList: true, field: "Which workshop?", info: ["The Workshop & Storage card it is made in. A new one makes its card on Infrastructure & Capability."], control: <>
                        <RadioChoice
                            label="Which workshop?"
                            group={offering.id + "-workshop"}
                            className="legal-entity-radio-stack"
                            disabled={disabled}
                            value={chosenWorkshop(capability, offering.id)}
                            onChange={(next) => offeringFacts.onChangeCapability?.(withWorkshopChosen(capability, offering.id, next, offering.name))}
                            options={[...workshops.map(slot => ({ id: slot.id, label: slot.name.trim() || "Unnamed Workshop & Storage" })), { id: NEW_WORKSHOP, label: "A new one" }]}
                        />
                    </> }]} />
                );
                // Only the question answered is saved; the others keep following their starts (owner, 2026-11-08).
                const write = (id: OfferingQuestionId, next: string[]) => change({ questions: { ...(offering.questions ?? {}), [id]: offeringChoose(id, shown[id] ?? [], next) } as OfferingAnswers });
                // (No longer a session or a course: its participants, duration and sessions are cleared from its Delivery card, so the plan no longer shares its hours
                // among them (owner, 2026-12-18 21:49 UTC+2: "edit different parts (clicking, unticking, etc) to see the reactions").)
                const writeSale = (next: string[]) => {
                    write("o25", next);
                    if (!offeringInSessions({ o25: next }) && (delivery.perSession || delivery.sessionLeast || delivery.sessionHours || delivery.courseSessions)) {
                        changeDelivery({ perSession: "", sessionLeast: "", sessionHours: "", courseSessions: "" });
                    } else if (next[0] !== "course" && delivery.courseSessions) {
                        changeDelivery({ courseSessions: "" });
                    }
                };
                const ask = (id: OfferingQuestionId) => {
                    const question = OFFERING_QUESTIONS.find(entry => entry.id === id)!;
                    const chosen = shown[id] ?? [];
                    // (A retired option still saved shows until it is unticked: offeringOptionsWith.)
                    const options = offeringOptionsWith(id, context, chosen, shown).map(option => ({ ...option }));
                    // (Of the end user or the buyer where the buyer is Proxy: offeringWho, 2026-11-09.)
                    const label = offeringWho(id, question.label, context, shown);
                    const save = (next: string[]) => id === "o25" ? writeSale(next) : write(id, next);
                    return (
                        <CardBody key={id} parts={[{ pair: true, fullList: true, field: label, info: [...offeringInfo(id, context, shown)], labelNote: question.max !== undefined ? <span className="business-foundation-tick-note">{question.max + " max"}</span> : undefined, control: <>
                            {question.many
                                ? (
                                    <>
                                        <div className="radio-choice legal-entity-radio-stack" role="group" aria-label={label}>
                                            <BusinessTicks name={whose + " " + label} disabled={disabled} options={options} chosen={chosen} max={question.max} onChange={(next) => save(next)} />
                                        </div>
                                        {/* (Other written in, as a Profile's: O20 to O22, one name a row of the numbered list; owner, 2026-11-15 16:43.) */}
                                        {question.other && chosen.includes("other") && (
                                            <NumberedListInput
                                                label={label + " Other"}
                                                items={writtenInRows(shown[id + "-other"])}
                                                autoFocusFirst={writtenInNames(shown[id + "-other"]).length === 0}
                                                disabled={disabled}
                                                onChange={(items) => change({ questions: { ...(offering.questions ?? {}), [id + "-other"]: items } as OfferingAnswers })}
                                            />
                                        )}
                                    </>
                                )
                                // A radio of short options stands in one row, as on the Segment and the Profile.
                                : segmentRowChoice({ ...question, box: "demographics" } as unknown as SegmentQuestion, options)
                                    ? <FittingRadioChoice label={label} group={offering.id + "-" + id} disabled={disabled} value={chosen[0] ?? ""} onChange={(next) => save([next])} options={options} />
                                    : <RadioChoice label={label} group={offering.id + "-" + id} className="legal-entity-radio-stack" disabled={disabled} value={chosen[0] ?? ""} onChange={(next) => save([next])} options={options} />}
                        </> }]} />
                    );
                };
                // The boxes of one section, each asking its questions (one question per band), then its Notes, the box's saved text.
                const parts = (list: typeof SUBSECTIONS.offerings.description) => list.map(part => {
                    // (One question per band: each asked question is one entry of the box's bands.)
                    const asked = (OFFERING_BOX_QUESTIONS[part.id] ?? []).filter(id => offeringAsks(id, context, shown));
                    // (The bands that follow an answer: a session's or a course's facts and a pack's after one sale, how far you travel after Where?, the trial's days after
                    // how they pay.)
                    const after: Partial<Record<OfferingQuestionId, ReactNode[]>> = { o25: [...classBands, ...packBands], o27: workshopBand ? [workshopBand] : [], o29w: travelBand ? [travelBand] : [], o30: trialBand ? [trialBand] : [] };
                    const bands = asked.flatMap(id => {
                        // (Under How do they get it?: where the customers are and how they get it do not fit; owner, 2026-11-17.)
                        const reach = id === "o29" ? offeringReachNote(shown, context) : null;
                        const band = reach ? <Fragment key={id}>{ask(id)}<p className="business-foundation-tick-note business-segment-settled" role="note">{reach}</p></Fragment> : ask(id);
                        return [band, ...(after[id] ?? [])];
                    });
                    const questions = [...(part.id === "benefit" ? [<Fragment key="needs">{needsBand}</Fragment>] : []), ...(part.id === "function" && activityBand ? [activityBand] : []), ...bands];
                    return {
                        ...part,
                        questions,
                        note: true,
                        level: 4,
                        weight: 2 + questions.length * 4
                    };
                });
                // Two sections, as the Profile's (owner, 2026-11-09): Description (Function, Content & Scope, Customer Benefit: the order plan, O3, 2026-12-24) and Terms & Service (Purchase & Delivery;
                // Requirements & Conditions left on 2026-12-22, the plan's section 5.7), the shared double rule between them; both keep their text in the Offering's one Description.
                return (
                    <>
                        {description(whose, parts(SUBSECTIONS.offerings.description), offering.description, (next) => change({ description: next }), true, undefined, groupFold(offering.id, "Description", whose), true)}
                        {description(whose, parts(SUBSECTIONS.offerings.terms), offering.description, (next) => change({ description: next }), true, undefined, groupFold(offering.id, "Terms & Service", whose), true, "Terms & Service")}
                    </>
                );
            })()}

        </>
    );

}
