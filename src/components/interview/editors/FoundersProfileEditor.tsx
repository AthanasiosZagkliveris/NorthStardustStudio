import CardBody, { type CardField, type CardPart } from "../cards/CardBody.tsx";
import { BusinessCard, OptionalField } from "../cards/BusinessCardFields.tsx";
import { NUMBER_LIMITS, limitedNumberText } from "../fields/numberInput.ts";
import { CSSProperties, ReactNode, useEffect } from "react";

import CardShell from "../cards/CardShell.tsx";
import FieldLabel from "../../controls/FieldLabel.tsx";
import {
    FOUNDER_CREDENTIAL_TYPES,
    FOUNDERS_PROFILE_SECTIONS,
    FounderProfileValue,
    FounderSkillValue,
    FoundersProfileValue,
    LegalEntityFounderValue,
    asFoundersProfileValue,
    founderProfiles,
    withFounderProfiles
} from "../../../framework/engine/answers/AnswerUtils.ts";

import { railId } from "../rails/railItems.ts";
import SectionTiles, { TILE_DIVIDER, type SectionTile } from "../tiles/SectionTiles.tsx";
import { workHue } from "../../../framework/engine/WorkColours.ts";
import SubTiles, { type SubTile } from "../tiles/SubTiles.tsx";
import NumberCell from "../../controls/NumberCell.tsx";
import { survivalMinimum } from "../../../framework/engine/answers/AnswerLegal.ts";
import CardNameInput from "../cards/CardNameInput.tsx";
import { summaryText } from "../cards/cardSummary.ts";
import FoldAllToggle from "../fields/FoldAllToggle.tsx";
import OptionPicker from "../fields/OptionPicker.tsx";

import InfoNote, { InfoText } from "../fields/InfoNote.tsx";
import { FieldMark, FieldStatus } from "../fields/fieldMarks.tsx";
import type { OpenPage } from "../tiles/jumpTo.ts";
import NumberedListInput from "../fields/NumberedListInput.tsx";
import StrategyTextArea from "../fields/StrategyTextArea.tsx";
import { useItemFolds } from "../fields/useItemFolds.ts";
import TextLink from "../fields/TextLink.tsx";


/**
 * What each question is for, the "i" beside it (see InfoNote): what
 * to write, and why a lender or investor reads it -- which is always
 * the one question, can this team carry out the plan? Three points
 * at most, as everywhere else in the app.
 */
const INFO = {

    roles: [
        "What does this founder do in the organisation?",
        "One role a line: a founder is often several things at once.",
        "Lenders and investors look for every key job to have someone who owns it."
    ],

    industryExperience: [
        "Which relevant companies, sectors, positions, projects or markets have they worked in?",
        "Say how long, where it helps.",
        "Lenders and investors look for a team that already knows the market it is entering."
    ],

    managementExperience: [
        "Say how big it was: how many people, how much money and for how long.",
        "It shows they can run the organisation as it grows."
    ],

    achievements: [
        "One achievement a line, with a figure where there is one: sales, customers, savings.",
        "Any business they started before, and how it turned out.",
        "Results are what make a track record believable."
    ],

    survival: [
        "What your household has a month without the business (a partner's pay, benefits, savings drawn), and what it costs a month: rent or mortgage, bills, food, travel, debts.",
        "The difference is the least you need from the business: Costs count it as your minimum pay, so the cash flow, the break-even and the runway include it.",
        "Source: Start Up Loans (British Business Bank), Personal Survival Budget."
    ],

    skills: [
        "Add one entry for each, and choose its type.",
        "Name what the plan relies on them for: sales, finance, operations, technical.",
        "Lenders and investors check that every capability the plan needs is covered by someone."
    ]

};

/**
 * What a Skills, Expertise & Qualifications entry's box asks for,
 * by its type -- and, before a type is chosen, every kind it can be.
 */
const SKILL_PLACEHOLDERS: Record<string, string> = {
    skill: "e.g. Negotiation",
    expertise: "Area of professional or technical expertise",
    qualification: "Degree or qualification, and where",
    certification: "Name and issuing body",
    licence: "Licence and where it applies",
    membership: "Body or credential",
    "": "Skill, expertise, qualification, certification, licence or membership"
};

/** An entry with nothing in it: the row the list always shows. */
const EMPTY_SKILL: FounderSkillValue = { type: "", text: "" };

interface FoundersProfileEditorProps {

    value: unknown;

    onChange: (value: FoundersProfileValue) => void;

    disabled?: boolean;

    /** See BrandStyleEditor.columnsDivider. */
    columnsDivider?: ReactNode;

    /** See AnswerRendererProps.showInstructions. */
    showInstructions?: boolean;

    /** The page drawn as tiles (the page's tile system): one for each founder and one for the capability gaps; the editor's own tests draw the whole page. */
    asTiles?: boolean;

    /** The frame's heading, on top of its tiles (a page of several sections). */
    frameTitle?: string;

    /** Only the founders, as the tiles under the owners in the Founders & Ownership dialog (design Questions 2, 8.5): what is given here (the Ownership: the founders, their shares and capital) stands above, one tile for each founder under it. */
    subTilesWith?: ReactNode;

    /**
     * A one-owner legal form (a sole proprietorship, a sole trader): there is one founder and no ownership to ask, so the dialog is the founder's card itself, its name
     * a cell in the head and, beside it, the capital the founder puts in, which is optional (design Questions 2, 8.5).
     */
    soleFounder?: {
        onName: (next: string) => void;
        capital: string;
        onCapital: (next: string) => void;
        /** "Capital (£)": what the cell says it is. */
        label: string;
        placeholder: string;
    };


    /**
     * THE PERSONAL SURVIVAL BUDGET (Questions 20, section 13; Start Up Loans): asked of a founder the business pays no salary, saved on the Legal Entity's founder
     * (beside the capital); the household's income and costs a month, and the least the founder needs from the business.
     */
    survival?: {
        asked: (id: string) => boolean;
        of: (id: string) => { income: string; costs: string };
        onChange: (id: string, patch: { householdIncome?: string; householdCosts?: string }) => void;
        /** "Household Income a Month (£)": what a cell says it is. */
        label: (text: string) => string;
        placeholder: string;
        money: (amount: number) => string;
    };

    /**
     * The founders answered under 3. Legal Entity, 2. Founders &
     * Ownership: who this page's cards are for, and in what order.
     */
    legalEntityFounders?: readonly LegalEntityFounderValue[];

    /** 3. Legal Entity, for the note shown while it names nobody. */
    onOpenLegalEntity?: OpenPage;

}

/**
 * The Identity System's Founders Profile page (see
 * AnswerType.FoundersProfile).
 *
 * One card per founder the Legal Entity names, in its order, under
 * the name given there -- this page describes the founders, it never
 * adds, removes or renames one. Then one box for the capabilities the
 * team as a whole lacks, and how they are covered.
 *
 * Every question is optional: the page strengthens a Business Plan's
 * Management section, and is never what keeps a System unfinished.
 */
export default function FoundersProfileEditor({

    value,

    onChange,

    disabled = false,

    columnsDivider,

    showInstructions = true,

    frameTitle,

    asTiles = false,

    subTilesWith,

    soleFounder,

    survival,

    legalEntityFounders = [],

    onOpenLegalEntity

}: FoundersProfileEditorProps) {

    /* Every named founder has an entry, seeded from the Legal Entity
       row where this page has none yet (see founderProfileOf) -- and
       written back (below), so what is saved says the same as what
       is shown, and the seeded answers become this page's own. */
    const profile = withFounderProfiles(value, legalEntityFounders);

    const storedJson = JSON.stringify(asFoundersProfileValue(value));
    const syncedJson = JSON.stringify(profile);

    useEffect(() => {
        if (!disabled && syncedJson !== storedJson) {
            onChange(JSON.parse(syncedJson) as FoundersProfileValue);
        }
        // onChange is a fresh function each render; the two
        // serialised values are what decide whether to write.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [disabled, storedJson, syncedJson]);

    const founders = founderProfiles(legalEntityFounders, profile);

    /** Which founder cards are open -- see useItemFolds. */
    const folds = useItemFolds();

    function update(patch: Partial<FoundersProfileValue>) {
        onChange({ ...profile, ...patch });
    }

    function updateFounder(id: string, patch: Partial<FounderProfileValue>) {
        update({
            founders: profile.founders.map(
                entry => entry.id === id ? { ...entry, ...patch } : entry
            )
        });
    }

    /* ---------- Building blocks ---------- */

    /**
     * The Legal Entity section's subsection box, numbered 1 and 2.
     * `info` puts an "i" on the title, for a subsection that is one
     * question and so has no field label of its own to carry it.
     */
    function subsection(index: number, children: ReactNode, titleExtra?: ReactNode, info?: string[]) {

        const title = FOUNDERS_PROFILE_SECTIONS[index];

        const heading = (
            <h3 className="legal-entity-section-head">
                <span className="legal-entity-section-number">
                    {(index + 1) + "."}
                </span>
                <span className="legal-entity-section-title">
                    {info
                        ? (
                            <InfoText text={title}>
                                <InfoNote label={title} points={info} />
                            </InfoText>
                        )
                        : title}
                    {/* A subsection that is one question (an "i" on
                        its title) is flagged by its title. */}
                    {info && <FieldMark label={title} section={railId(title)} />}
                </span>
            </h3>
        );

        return (
            <section
                className="legal-entity-section"
                data-anchor={"founders-profile-section-" + index}
                data-rail={railId(FOUNDERS_PROFILE_SECTIONS[index])}
            >

                {titleExtra
                    ? (
                        <div className="fold-group-head">
                            {heading}
                            {titleExtra}
                        </div>
                    )
                    : heading}

                {info && <FieldStatus label={title} section={railId(title)} />}

                {children}

            </section>
        );

    }

    /** A label with its "i", as the Legal Entity section draws one. */

    /** `tint`: in the founder's card in its dialog, the field is a tinted band (the bands alternate: owner, 2026-11-10). */
    function field(text: string, info: string[], control: ReactNode, wide = false, tint = false): CardField {
        return { field: text, by: "band", info, control, className: (wide ? "legal-entity-field-wide" : "legal-entity-field") + " founder-band" + (tint ? " founder-band-tint" : "") };
    }

    /**
     * A founder's Skills, Expertise & Qualifications: the same
     * numbered list as Roles and Key Achievements -- Enter opens the
     * next line, Backspace on an empty one takes it away, a line is
     * dragged by its number -- with each line's type chosen at its
     * end. A line's type moves with it (see NumberedListInput's
     * `origins`), and its placeholder asks for that type.
     */
    function skillList(founder: FounderProfileValue, who: string) {

        const entries = founder.skills.length > 0 ? founder.skills : [EMPTY_SKILL];

        const save = (next: FounderSkillValue[]) =>
            updateFounder(founder.id, { skills: next.length > 0 ? next : [EMPTY_SKILL] });

        return (
            <NumberedListInput
                label={who + " skills entry"}
                items={entries.map(entry => entry.text)}
                disabled={disabled}
                placeholderFor={(index) => SKILL_PLACEHOLDERS[entries[index]?.type ?? ""] ?? SKILL_PLACEHOLDERS[""]}
                onChange={(items, origins) => save(items.map((text, index) => ({
                    type: origins[index] >= 0 ? entries[origins[index]]?.type ?? "" : "",
                    text
                })))}
                // The kind of each line, in the app's own drop-down: one line, a long kind cut with an ellipsis (its full text is the tooltip and stands in the open list).
                lineEnd={(index) => (
                    <OptionPicker
                        label={who + " skills entry " + (index + 1) + " type"}
                        placeholder="Type"
                        options={FOUNDER_CREDENTIAL_TYPES.map(kind => kind.label)}
                        disabled={disabled}
                        fill
                        value={FOUNDER_CREDENTIAL_TYPES.find(kind => kind.id === (entries[index]?.type ?? ""))?.label ?? ""}
                        onChange={(next) => save(entries.map((entry, at) => at === index
                            ? { ...entry, type: FOUNDER_CREDENTIAL_TYPES.find(kind => kind.label === next)?.id ?? "" }
                            : entry))}
                    />
                )}
            />
        );

    }

    /**
     * ROW 3, THE PERSONAL SURVIVAL BUDGET (Questions 20, section 13), TWO EQUAL COLUMNS: the household's income a month | its costs a month, then, in the costs'
     * band, the least the founder needs from the business (the costs less the income, never below nothing).
     */
    function survivalRow(founder: FounderProfileValue & { name: string }, who: string): CardPart {
        if (!survival) {
            return null;
        }
        const budget = survival.of(founder.id);
        const minimum = survivalMinimum({ householdIncome: budget.income, householdCosts: budget.costs });
        const cell = (text: string, value: string, key: "householdIncome" | "householdCosts") => (
            <NumberCell
                limits={NUMBER_LIMITS.money}
                aria-label={who + " " + text.toLowerCase()}
                placeholder={survival.placeholder}
                disabled={disabled}
                value={value}
                onChange={(event) => {
                    const next = limitedNumberText(event.target.value, value, NUMBER_LIMITS.money);
                    if (next !== value) {
                        survival.onChange(founder.id, { [key]: next });
                    }
                }}
            />
        );
        return {
            group: "legal-entity-field-wide founders-profile-row founders-profile-row-two",
            parts: [
                field(survival.label("Household Income a Month"), INFO.survival, cell("Household income a month", budget.income, "householdIncome")),
                field(survival.label("Household Costs a Month"), INFO.survival, (
                    <>
                        {cell("Household costs a month", budget.costs, "householdCosts")}
                        {minimum !== null && <p className="financial-muted financial-inline-note">{minimum > 0 ? "You need about " + survival.money(minimum) + " a month from the business." : "Your household is covered without pay from the business."}</p>}
                    </>
                ), false, true)
            ]
        };
    }

    /* ---------- A founder ---------- */

    function founderCard(founder: FounderProfileValue & { name: string }, index: number, always = false) {

        const open = always || folds.isOpen(founder.id);
        /** The one founder of a one-owner form: the card carries the name and the capital cells. */
        const sole = soleFounder !== undefined;

        /** What names this founder's fields for assistive technology. */
        const who = "Founder " + (index + 1);

        /* Folded, the roles are read under the name. */
        const summary = summaryText(founder.roles.filter(Boolean).join(", "));

        return (

            /* Named on the Legal Entity section, so the name is shown rather than asked, and there is no ×. */
            <BusinessCard
                legal
                key={founder.id}
                anchor={"founder-profile-" + founder.id}
                kind="Founder"
                number={index + 1}
                name={founder.name}
                head={sole ? <></> : undefined}
                emptyName=""
                open={open}
                onToggle={always ? undefined : () => folds.toggle(founder.id)}
                summary={typeof summary === "string" ? summary : undefined}
            >

                {open && (
                    <CardBody className="legal-entity-grid" parts={[
                        // (A ONE-OWNER FORM: the name a cell, and beside it the capital the founder puts in, optional (the tick box of every optional field): the two stand on
                        // the card's columns, the capital over the same column as a skill's kind.)
                        sole && soleFounder && {
                            shared: (
                                <div className="legal-entity-field-wide founders-profile-sole-row">
                                    <div className="legal-entity-field">
                                        <FieldLabel className="legal-entity-label">Name</FieldLabel>
                                        <CardNameInput ariaLabel={who + " name"} placeholder="Name" disabled={disabled} value={founder.name} onChange={soleFounder.onName} />
                                    </div>
                                    <OptionalField
                                        label={soleFounder.label}
                                        filled={soleFounder.capital.trim() !== ""}
                                        disabled={disabled}
                                        onClear={() => soleFounder.onCapital("")}
                                    >
                                        <NumberCell
                                            limits={NUMBER_LIMITS.money}
                                            aria-label={who + " " + soleFounder.label}
                                            placeholder={soleFounder.placeholder}
                                            disabled={disabled}
                                            value={soleFounder.capital}
                                            onChange={(event) => soleFounder.onCapital(limitedNumberText(event.target.value, soleFounder.capital, NUMBER_LIMITS.money))}
                                        />
                                    </OptionalField>
                                </div>
                            )
                        },
                        // (ROW 0: the Roles, one column of the card's two (as wide as each box below it), the second column left empty.)
                        {
                            group: "legal-entity-field-wide founders-profile-row founders-profile-row-two",
                            parts: [
                                field("Roles", INFO.roles, (
                                    <NumberedListInput
                                        label={who + " roles"}
                                        placeholder="A role, e.g. Head of Sales"
                                        items={founder.roles}
                                        disabled={disabled}
                                        onChange={(items) => updateFounder(founder.id, { roles: items })}
                                    />
                                ), false, true)
                            ]
                        },
                        // (ROW 1, TWO EQUAL COLUMNS: Relevant Industry Experience | Management Experience, tops level, each growing with its text. One column in a narrow card.)
                        {
                            group: "legal-entity-field-wide founders-profile-row founders-profile-row-two",
                            parts: [
                                field("Relevant Industry Experience", INFO.industryExperience, (
                                    <StrategyTextArea
                                        className="interview-input business-foundation-note"
                                        ariaLabel={who + " relevant industry experience"}
                                        placeholder="Relevant companies, sectors, positions, projects, markets or professional experience"
                                        disabled={disabled}
                                        value={founder.industryExperience}
                                        onChange={(next) => updateFounder(founder.id, { industryExperience: next })}
                                    />
                                )),
                                field("Management Experience", INFO.managementExperience, (
                                    <StrategyTextArea
                                        className="interview-input business-foundation-note"
                                        ariaLabel={who + " management experience"}
                                        placeholder="Leading people, projects, budgets, businesses or operations"
                                        disabled={disabled}
                                        value={founder.managementExperience}
                                        onChange={(next) => updateFounder(founder.id, { managementExperience: next })}
                                    />
                                ), false, true)
                            ]
                        },
                        // (ROW 2, TWO EQUAL COLUMNS: Key Achievements | Skills, Expertise & Qualifications.)
                        {
                            group: "legal-entity-field-wide founders-profile-row founders-profile-row-two",
                            parts: [
                                field("Key Achievements", INFO.achievements, (
                                    <NumberedListInput
                                        label={who + " key achievements"}
                                        placeholder="What was achieved, your contribution, the measurable result"
                                        items={founder.achievements}
                                        disabled={disabled}
                                        onChange={(items) => updateFounder(founder.id, { achievements: items })}
                                    />
                                )),
                                field("Skills, Expertise & Qualifications", INFO.skills, skillList(founder, who), false, true)
                            ]
                        },
                        survival && survival.asked(founder.id) && survivalRow(founder, who)
                    ]} />
                )}

            </BusinessCard>

        );

    }

    /** Every line, as written (no display cap: the tile lists them all and scrolls, as the Legal Entity tiles; owner, 2026-11-09). */
    const lines = (list: readonly string[]) => list.map(text => text.trim()).filter(text => text.length > 0);
    /** What a founder's tile says: the roles, a line, then the skills and degrees (each as written: no kind before it). */
    const founderLines = (founder: FounderProfileValue & { name: string }) => {
        const skills = lines(founder.skills.map(entry => entry.text));
        return [...lines(founder.roles), ...(skills.length > 0 ? [TILE_DIVIDER, ...skills] : [])];
    };
    /* (No Capability dialog: the skills the business still needs are asked on Capacity & Delivery, 3. Infrastructure & Capability; owner, 2026-11-16 20:25.) */

    /* A ONE-OWNER FORM: the founder's card alone, with the name and the capital in its head. */
    if (soleFounder && founders.length > 0) {
        return <div className="legal-entity-body legal-entity-subview founders-profile" data-rail={railId(FOUNDERS_PROFILE_SECTIONS[0])}>{founderCard(founders[0], 0, true)}</div>;
    }

    /* THE FOUNDERS AS THE SUB TILES OF FOUNDERS & OWNERSHIP: Ownership first, then a tile for each founder, whose dialog is the founder's card. */
    if (subTilesWith) {
        const tiles: SubTile[] = [
            ...founders.map((founder, index): SubTile => {
                const listed = founderLines(founder);
                return {
                    id: "founder-profile-" + founder.id,
                    title: founder.name.trim() || "Founder " + (index + 1),
                    items: listed,
                    itemMarks: listed.map(item => item === TILE_DIVIDER ? undefined : { bullet: true }),
                    content: () => <div className="legal-entity-body legal-entity-subview founders-profile" data-rail={railId(FOUNDERS_PROFILE_SECTIONS[0])}>{founderCard(founder, index, true)}</div>
                };
            })
        ];
        return <SubTiles label="Founders & Ownership" tiles={tiles} header={subTilesWith} tilesTitle="Profiles" />;
    }

    /* THE PAGE AS TILES: each founder is a tile (the name, the roles). A tile opens its card in its dialog. */
    if (asTiles) {
        const tiles: SectionTile[] = [
            ...founders.map((founder, index): SectionTile => {
                // The roles, a line, then the skills and degrees: two lists, each line with its bullet.
                // (The skills as the section lists them, each as written: no kind before it.)
                const skills = lines(founder.skills.map(entry => entry.text));
                const listed = [...lines(founder.roles), ...(skills.length > 0 ? [TILE_DIVIDER, ...skills] : [])];
                return {
                id: "founder-profile-" + founder.id,
                large: true,
                title: founder.name.trim() || "Founder " + (index + 1),
                rail: railId(FOUNDERS_PROFILE_SECTIONS[0]),
                items: listed,
                itemMarks: listed.map(item => item === TILE_DIVIDER ? undefined : { bullet: true }),
                content: () => <div className="column-tile-content legal-entity legal-entity-unframed founders-profile" data-rail={railId(FOUNDERS_PROFILE_SECTIONS[0])}><div className="legal-entity-body">{founderCard(founder, index, true)}</div></div>
                };
            })
        ];
        return (
            <div className="answer-columns business-foundation business-engagement business-capability column-tiles-page" style={{ "--answer-column-count": 1 } as CSSProperties}>
                <CardShell
                    
                    data-anchor="column-tiles"
                    style={{ "--strategy-theme-hue": workHue("define") } as CSSProperties}
                >
                    <div className="card-scroll">
                        <div className="business-capability-section business-capability-tiles-section">
                            {frameTitle ? <div className="business-engagement-section-head tiles-frame-head"><span className="field-group-title business-foundation-subhead">{frameTitle}</span></div> : <div className="business-capability-heading-spacer" aria-hidden="true" />}
                            {founders.length === 0 && (
                                <p className="legal-entity-empty-note">Add founders under 1. Identity System → Definition & Purpose → Founders & Ownership and they appear here.</p>
                            )}
                            <SectionTiles label="Founders Profile" hue={workHue("define")} tiles={tiles} />
                        </div>
                    </div>
                </CardShell>
            </div>
        );
    }

    return (

        <div
            className="brand-style legal-entity founders-profile"
            style={{ "--answer-column-count": 1 } as CSSProperties}
        >

            <div className="brand-style-head">

                {showInstructions && (
                    <div className="answer-column-questions">
                        <span className="answer-question-line answer-question-line-bullet">
                            • Describe each founder as a lender or investor will read them:
                            can this team carry out the plan?
                        </span>
                        <span className="answer-question-line answer-question-line-bullet">
                            • The founders are the ones named in Founders & Ownership.
                            Add or rename them there.
                        </span>
                        <span className="answer-question-line answer-question-line-bullet">
                            • Every question is optional. Answer what applies; the skills the
                            business still needs are asked on Capacity & Delivery.
                        </span>
                    </div>
                )}

            </div>

            {columnsDivider && (
                <div className="answer-columns-divider">{columnsDivider}</div>
            )}

            <div className="legal-entity-body">

                {/* ---------- 1. Founders ---------- */}

                {subsection(0, (
                    founders.length > 0
                        ? founders.map((founder, index) => founderCard(founder, index))
                        : (
                            <p className="legal-entity-empty-note">
                                Add founders under{" "}
                                {onOpenLegalEntity
                                    ? (
                                        <TextLink
                                            type="button"
                                            className="business-engagement-link"
                                            onClick={() => onOpenLegalEntity(["legal-section-1"])}
                                        >
                                            1. Identity System → Definition & Purpose → Founders & Ownership
                                        </TextLink>
                                    )
                                    : "1. Identity System → Definition & Purpose → Founders & Ownership"}
                                {" "}and they appear here.
                            </p>
                        )
                ), (
                    <FoldAllToggle
                        ids={founders.map(founder => founder.id)}
                        folds={folds}
                        label="founders"
                    />
                ))}

            </div>

        </div>

    );

}
