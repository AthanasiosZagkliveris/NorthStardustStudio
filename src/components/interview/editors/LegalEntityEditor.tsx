import CardBody from "../cards/CardBody.tsx";
import { CSSProperties, ReactNode, useLayoutEffect } from "react";
import { HANDED_TILES_KEY, useJoinedChapter } from "../tiles/joinedChapter.ts";
import CardShell from "../cards/CardShell.tsx";
import SectionTiles, { DialogHeading, type SectionTile } from "../tiles/SectionTiles.tsx";
import CardBoxes from "../cards/CardBoxes.tsx";
import FoundersProfileEditor from "./FoundersProfileEditor.tsx";
import { workHue } from "../../../framework/engine/WorkColours.ts";
import { FOUNDERS_PROFILE_SECTIONS, LEGAL_ENTITY_SECTIONS, asLegalEntityValue } from "../../../framework/engine/answers/AnswerUtils.ts";
import { legalFormOptions } from "../../../framework/engine/legal/LegalEntityJurisdictions.ts";
import { railId } from "../rails/railItems.ts";
import { InfoPoint } from "../fields/InfoNote.tsx";

import { INFO, LegalEntityEditorProps } from "./legal/shared.tsx";
export { formationIssues } from "./legal/shared.tsx";
import { useLegalState } from "./legal/useLegalState.tsx";
import { useLegalFieldsAndSections } from "./legal/useLegalFieldsAndSections.tsx";
import { useLegalCardsAndSections } from "./legal/useLegalCardsAndSections.tsx";
import { useRegistrationCards } from "./legal/useRegistrationCards.tsx";

/**
 * The Identity System's Legal Entity section (see
 * AnswerType.LegalEntity).
 *
 * Six subsections in one progressive form, running from the
 * organization itself to its founders, its registration, its tax
 * identity, whatever else the law asks of it, and what all of that
 * costs. Built for a founder rather than a lawyer: every field is
 * answerable without legal or accounting knowledge, and nothing
 * jurisdiction-specific is shown until the jurisdiction is known.
 *
 * The page narrows as it learns. Choosing a Country fixes what the
 * consumption tax is called and which legal forms are offered;
 * choosing a Legal Form sets whether capital is asked about. Both
 * are suggestions the user can override, and for a country this app
 * carries no profile for, the page says so and asks its questions
 * in wording that assumes no particular legal system (see
 * LegalEntityJurisdictions).
 *
 * Everything optional is behind an "+ Add" rather than sitting empty
 * on screen, which is what keeps a page this long readable for the
 * many organizations that need only the first half of it.
 */
/**
 * THE FOUNDERS & OWNERSHIP TILE'S FACE (a master tile of 1. Definition, the Identity System's page 1, since 2026-11-09; its answer is still the
 * Legal Entity's): with the Founders Profile's saver, the founders' names, each a link to the founder's card in its dialog (a one-owner form
 * has no such cards); without it, the owners with their shares.
 */
export function foundersTileFace(value: unknown, holdsFounders: boolean): Pick<SectionTile, "items" | "itemMarks" | "links"> {
    const entity = asLegalEntityValue(value);
    const lines = (list: readonly string[]) => list.map(text => text.trim()).filter(text => text.length > 0);
    const named = entity.founders.filter(founder => founder.name.trim());
    const soleFounderSettled = legalFormOptions(entity.organisation.country, entity.organisation.subdivision)
        .find(form => form.label === entity.organisation.legalForm)?.soleFounder === true && entity.founders.length === 1;
    if (holdsFounders) {
        const names = lines(named.map(founder => founder.name.trim()));
        return {
            items: names,
            itemMarks: names.map(() => ({ bullet: true })),
            links: soleFounderSettled ? undefined : named.map(founder => ({ box: "founder-profile-" + founder.id }))
        };
    }
    return named.length === 1
        ? { items: [named[0].name.trim()], itemMarks: [{ centre: true }] }
        // (A name, then its share after a dash: two columns, the dashes in one.)
        : { items: lines(named.map(founder => founder.name.trim() + "\u0001" + (founder.ownership.trim() ? "\u2014 " + founder.ownership.trim() + "%" : ""))), itemMarks: named.map(() => undefined) };
}

export default function LegalEntityEditor(props: LegalEntityEditorProps) {

    // (ON THE IDENTITY SYSTEM'S ONE PAGE (PageGroups.ts, `handsTiles`; owner, 2026-11-20 13:02 UTC+2): the page's tiles go to the Definition chapter, which is told
    // once this editor has drawn; joinedChapter.ts.)
    // (Only the page's own Legal Entity hands its tiles: the instances drawn inside the Definition chapter -- Founders & Ownership, the Organisation, the
    // Positioning -- never tell the chapter, or each draw of it would start the next.)
    const joined = useJoinedChapter();
    const handTo = joined && props.asTiles && !props.foundersOnly && !props.audienceOnly && !props.organizationOnly && !props.cardsOnly ? joined : null;
    useLayoutEffect(() => {
        handTo?.changed();
    });

    const part1 = useLegalState(props);
    const part2 = { ...part1, ...useLegalFieldsAndSections({ ...part1 }) };
    const part3 = { ...part1, ...part2, ...useLegalCardsAndSections({ ...part1, ...part2 }), ...useRegistrationCards(part1) };
    const foundersOnly = props.foundersOnly === true;
    const { registrationCardList, registrationBoxes, registrationAdd, registrationMissing, registrationCardFor, registrationHolds, amountLabel, soleFounderSettled, updateFounder, foundersProfile, onChangeFoundersProfile, organizationOnly, audienceOnly, audience, asTiles, cardsOnly, columnsDivider, disabled, entity, frameTitle, section0, section1, section2, section3, section4, section5, showInstructions, update } = part3;

    /* THE PAGE AS TILES (the page's tile system), one for each of its six sections. A tile opens its section in its dialog: Organization and Founders & Ownership with no
       frame around them, Formation & Registration and Tax & Business Registration in theirs; Additional Legal Requirements and Legal Entity Expenses open a box for each card
       (as the Business System's cards do), and a box opens its card floating. */
    /* THE ORGANIZATION TILE OF PAGE 1 (Definition): only its dialog, as the tile opens it (design Questions 2, 8.5). */
    if (audienceOnly) {
        return (
            <div className="legal-entity legal-entity-unframed legal-entity-body legal-entity-org-body">
                {audience}
                {/* A divider line across, then the tile's own text under it. */}
                <CardBody parts={[{ line: true, className: "legal-entity-org-rule" }]} />
            </div>
        );
    }
    if (organizationOnly) {
        return (
            <div className="column-tile-content legal-entity legal-entity-unframed" data-rail={railId(LEGAL_ENTITY_SECTIONS[0])}>
                <DialogHeading title="Organisation" info={["Choose the country first: the legal forms, the registry and the activity codes follow it."]} band />
                <div className="legal-entity-body">{section0}</div>
            </div>
        );
    }
    if (asTiles) {
        const rail = (section: number) => railId(LEGAL_ENTITY_SECTIONS[section]);
        // (Every dialog of the page opens with the one heading the Business System's do: the title, then its "i".)
        const SECTION_INFO: Record<number, InfoPoint[]> = {
            0: ["What the organisation is in law: its name, what it does, its legal form and where it is."],
            1: ["Who the founders are, how much of the organisation each owns, and what each brings to it."]
        };
        const plain = (section: number, body: ReactNode) => (
            <div className="column-tile-content legal-entity legal-entity-unframed" data-rail={rail(section)}>
                <DialogHeading title={LEGAL_ENTITY_SECTIONS[section]} info={SECTION_INFO[section]} band />
                <div className="legal-entity-body">{body}</div>
            </div>
        );
        /** A card floating over its tile keeps the page's Legal Entity scope, the card straight in its content as every floated card's (its head's number and
            name in one cell, the name 12px after the number: Design 2 s2, `--list-number-gap`). */
        const floating = (card: ReactNode) => <div className="column-tile-content legal-entity">{card}</div>;
        // WHAT A CARD STILL LACKS: its tile flashes red (useRegistrationCards.tsx).
        const missingById = registrationMissing;
        /** The page holds the founders' tiles (a page of the Identity System that is given the Founders Profile's saver). */
        const holdsFounders = onChangeFoundersProfile !== undefined;
        // THE FOUNDERS & OWNERSHIP TILE stands on 1. Definition (owner, 2026-11-09): the Definition draws it (AnswerRenderer) with this dialog
        // (`foundersOnly`); its face is `foundersTileFace`. It is no tile of the Legal Entity section.
        // (The dialog holds the Ownership, with the founders' profile tiles under it; without the Founders Profile saver, the Ownership alone.)
        const foundersTile: SectionTile = {
                id: "legal-entity-founders", title: "Founders & Ownership", large: true, rail: rail(1), also: [railId(FOUNDERS_PROFILE_SECTIONS[0])], anchor: "legal-section-1",
                ...foundersTileFace(entity, holdsFounders),
                content: () => holdsFounders && onChangeFoundersProfile
                    ? (
                        <div className="column-tile-content legal-entity legal-entity-unframed" data-rail={rail(1)}>
                            <DialogHeading title="Founders & Ownership" info={SECTION_INFO[1]} band />
                            <FoundersProfileEditor
                                value={foundersProfile}
                                onChange={onChangeFoundersProfile}
                                legalEntityFounders={entity.founders}
                                disabled={disabled}
                                // (A one-owner form has no ownership to ask: the founder's card, its name a cell and the capital optional beside it.)
                                soleFounder={soleFounderSettled ? {
                                    onName: (next) => updateFounder(0, { name: next }),
                                    capital: entity.founders[0]?.capital ?? "",
                                    onCapital: (next) => {
                                        // (A keystroke the cell refused hands back what it had: nothing is saved, so nothing is redrawn under the typing.)
                                        if (next === (entity.founders[0]?.capital ?? "")) {
                                            return;
                                        }
                                        const founders = entity.founders.map((founder, at) => at === 0 ? { ...founder, capital: next } : founder);
                                        update({ founders, capitalApplies: next.trim().length > 0 });
                                    },
                                    label: amountLabel("Capital"),
                                    placeholder: "Amount"
                                } : undefined}
                                subTilesWith={<div className="legal-entity-body legal-entity-subview">{section1}</div>}
                            />
                        </div>
                    )
                    : plain(1, section1)
        };
        if (foundersOnly) {
            return <>{foundersTile.content()}</>;
        }
        const tiles: SectionTile[] = [
            // (No Capability tile: the skills the business still needs are asked on Capacity & Delivery, 3. Infrastructure & Capability; owner, 2026-11-16 20:25.)
            // (REGISTRATIONS & COMPLIANCE, ONE MASTER TILE OF CARDS (owner, 2026-12-28: "make only tiles, and merge the expenses to the cards"; one category, its name
            // "Registrations & Compliance"): every registration, tax registration, filing, register, officer and duty, a box each, each fee on its card
            // (useRegistrationCards.tsx). Its id is the Registrations tile's, so every link, note and card opened by it lands.)
            {
                id: "legal-entity-registrations", title: "Registrations & Compliance", large: true, rail: rail(2), also: [rail(3), rail(4), rail(5)], view: true,
                // (Every card by the name its box shows, each a link to it.)
                items: registrationCardList.map(card => card.name.trim() || "Unnamed card"),
                itemMarks: registrationCardList.map(() => ({ bullet: true })),
                links: registrationCardList.map(card => ({ card: card.id })),
                holds: registrationHolds,
                cardFor: (id: string) => {
                    const card = registrationCardFor(id);
                    return card ? floating(card) : null;
                },
                add: registrationAdd,
                content: () => (
                    <div className="column-tile-content legal-entity legal-entity-unframed" data-rail={rail(2)}>
                        <DialogHeading title="Registrations & Compliance" info={INFO.expenses} band />
                        <CardBoxes items={registrationBoxes} label="Registrations & Compliance" what="Card" add={registrationAdd} autoStart={false} />
                    </div>
                )
            }
        ];
        if (cardsOnly) {
            return <SectionTiles label={LEGAL_ENTITY_SECTIONS.join(", ")} hue={workHue("define")} tiles={tiles} incomplete={missingById} cardsOnly />;
        }
        // (No frame of its own on the Identity System's one page: its Registrations & Expenses tile stands in the Definition chapter, its id, dialog and cards as they are.)
        if (handTo) {
            handTo.set(HANDED_TILES_KEY, tiles);
            return null;
        }
        return (
            <div className="answer-columns business-foundation business-engagement business-capability column-tiles-page" style={{ "--answer-column-count": 1 } as CSSProperties}>
                <CardShell
                    
                    data-anchor="column-tiles"
                    style={{ "--strategy-theme-hue": workHue("define") } as CSSProperties}
                >
                    <div className="card-scroll">
                        <div className="business-capability-section business-capability-tiles-section">
                            {frameTitle ? <div className="business-engagement-section-head tiles-frame-head"><span className="field-group-title business-foundation-subhead">{frameTitle}</span></div> : <div className="business-capability-heading-spacer" aria-hidden="true" />}
                            <SectionTiles label={LEGAL_ENTITY_SECTIONS.join(", ")} hue={workHue("define")} tiles={tiles} incomplete={missingById} />
                        </div>
                    </div>
                </CardShell>
            </div>
        );
    }
    return (

        <div
            className="brand-style legal-entity"
            style={{ "--answer-column-count": 1 } as CSSProperties}
        >

            <div className="brand-style-head">

                {showInstructions && (
                    <div className="answer-column-questions">
                        <span className="answer-question-line answer-question-line-bullet">
                            • Record what your organization is legally, who owns it, how it
                            was registered, and how it is identified for tax.
                        </span>
                        <span className="answer-question-line answer-question-line-bullet">
                            • Start with the Country and the Legal Form. The rest of the page
                            adjusts to them.
                        </span>
                        <span className="answer-question-line answer-question-line-bullet">
                            • Leave out anything your organization does not have. Use the Add
                            buttons only for what applies to you.
                        </span>
                    </div>
                )}

            </div>

            {columnsDivider && (
                <div className="answer-columns-divider">{columnsDivider}</div>
            )}

            <div className="legal-entity-body">

                {/*
                    Subsections 1 and 2 side by side, each half the page
                    as every subsection here: what the organization is
                    and where, beside who owns it. Each as tall as its
                    own content.
                */}
                <div className="legal-entity-row">

                {/* ---------- 1. Organisation ---------- */}

                {section0}

                {/* ---------- 2. Founders & Ownership ---------- */}

                {section1}

                </div>

                {/*
                    Subsections 3 and 4 side by side: how the organisation is
                    registered, and how it is identified for tax, are
                    the two halves of the same page of paperwork. In
                    the nine countries where one number does both
                    jobs, they are literally the same answer, and
                    seeing them together is what makes that obvious.
                */}
                <div className="legal-entity-row">

                {/* ---------- 3. Formation & Registration ---------- */}

                {section2}

                {/* ---------- 4. Tax & Business Registration ---------- */}

                {/* ONE LIST on the Name | Number columns of 3.: the tax
                    number first (its local name, "UTR", "EIN") beside its
                    box, then the consumption tax as a tick (ticked, its
                    number beside it; unticked, not registered -- which is
                    also the answer where it does not apply), then, under
                    "Tax / Registration" and "Number", any others added,
                    each with its ×. The ×
                    column is kept on every row, so the Number column stands
                    at the same x as 3.'s. */}
                {section3}

                </div>

                {/*
                    The other pair. What else the law asks of this
                    organisation, beside what all of it costs -- a
                    requirement and its expense are usually the same
                    fact counted twice, and an expense here can link
                    straight to a requirement there. Side by side is
                    what makes that reachable without scrolling
                    between them.
                */}
                <div className="legal-entity-row">

                {/* ---------- 5. Additional Legal Requirements ---------- */}

                {section4}

                {/* ---------- 6. Legal Entity Expenses ---------- */}

                {section5}

                </div>

            </div>

        </div>

    );

}
