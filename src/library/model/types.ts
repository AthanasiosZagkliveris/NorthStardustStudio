/**
 * The model of the assets library (docs/design/library/01-library-system.md).
 *
 * An asset has a code: three capital letters for its kind, a dot and a three-digit
 * number in the order it was created (BTN.001: the first button). A variant is an
 * edited version of its asset and has a code of the asset's letters, the variant's
 * letters, the asset's number and the variant's number (BTN.DLT.001.001: the first
 * variant, Delete, of BTN.001). A variable is a named property with a fixed list of
 * values; every variable and every value has a name and a description.
 */

type AssetCategory = "component" | "field" | "card" | "tile" | "frame";

/** The letters of the kinds of asset, and the category each belongs to (the owner approved the list, 2026-10-15). */
export const KINDS = {
    BTN: { name: "button", category: "component" },
    DRP: { name: "dropdown", category: "component" },
    TIK: { name: "tick box", category: "component" },
    TXT: { name: "text input", category: "component" },
    LST: { name: "list", category: "component" },
    DIV: { name: "divider", category: "component" },
    TXS: { name: "text", category: "component" },
    SYM: { name: "card symbol", category: "component" },
    PCK: { name: "picker", category: "component" },
    IMG: { name: "image holder", category: "component" },
    ICN: { name: "icon", category: "component" },
    DAT: { name: "date cell", category: "component" },
    ARW: { name: "arrow", category: "component" },
    BUL: { name: "bullet", category: "component" },
    FLD: { name: "field", category: "field" },
    TIL: { name: "tile", category: "tile" },
    CRD: { name: "card", category: "card" },
    FRM: { name: "frame", category: "frame" }
} as const satisfies Record<string, { name: string; category: AssetCategory }>;

/**
 * The look an asset has by default: the most used one that the card scan measured. The text
 * hierarchy of the app is 14 (small), 18 (body), 24 (h3), 28 (h2) and 36 (h1); scale says where
 * the type size stands against it.
 */
export interface Look {
    /** null when the height follows the words. */
    height: number | null;
    /** Set where the height follows the words but is never less than this (a free text, a name cell). */
    minHeight?: number;
    /** Set where the width is part of the look (a square box); otherwise the width follows the layout. */
    width?: number;
    fontSize: number;
    fontWeight: string;
    corners: string;
    paddingLeft: number;
    paddingTop: number;
    border: number;
    /** "body 18", "small 14", or "off the scale: 16". */
    scale: string;
    /** How many of this look the scan found (instances in the example organisation). */
    found: number;
    /** In how many places of the app's UI it stands: distinct pages and classes, not instances. */
    places?: number;
    /** The gaps between the parts of a field made of parts (the phone rail: its arrows from the screen's edge, its bullets from the arrows and from each other), in px. */
    gaps?: Readonly<Record<string, number>>;
    /** A card part's colour tint: the percent of the card's ink it is drawn at (a band; 0 for the ground or a line), the step of tintSteps it names. */
    tint?: number;
}

/** One value a variable can take. */
interface VariableValue {
    name: string;
    description: string;
    /** A width in px, where the value is one (the width steps of VAR019). */
    width?: number;
}

/** A named property of an asset with a fixed list of values. Code: VAR and three digits. */
export interface Variable {
    code: string;
    name: string;
    description: string;
    values: readonly VariableValue[];
}

/** An edited version of the main asset. */
export interface Variant {
    /** BTN.DLT.001.001 */
    code: string;
    name: string;
    description: string;
    /** What this variant edits in the main asset, in plain words. */
    edits: string;
    /** The value of each variable this variant fixes (variable code -> value name). */
    values: Readonly<Record<string, string>>;
    /** The default look of this variant, where it differs from the asset's. */
    look?: Look;
    /** The parts this variant has that differ from the main asset (a card kind's own fields, for example). */
    requires?: readonly Requirement[];
    /** What kind of thing it is (a cell you fill in, numbers only; a text you read, generated), where it differs from the asset's. */
    kind?: string;
    /** The frames, pages and cards it is placed in (the fields that use it are read from the catalogue). */
    belongs?: string;
}

/** A part an asset is made of: another asset, in a variant, in a role. */
export interface Requirement {
    asset: string;
    variant?: string;
    role: string;
}

export interface Asset {
    /** BTN.001 */
    code: string;
    name: string;
    category: AssetCategory;
    summary: string;
    /** The variables of the asset (variable codes). */
    variables: readonly string[];
    variants: readonly Variant[];
    requires: readonly Requirement[];
    /** The default look of the asset (the most used one measured). */
    look?: Look;
    /** The other looks measured: merged into the default (a few uses, within 2px) or kept (the owner decides). */
    lookNotes?: readonly string[];
    /** The group the component belongs to (HOLD.CEL): every component has one. */
    group?: string;
    /** What kind of thing it is, in plain words (a cell you fill in; a text you read, prefilled or generated; a button that acts). */
    kind?: string;
    /** The frames, pages and cards it is placed in (the fields that use it are read from the catalogue). */
    belongs?: string;
    /** The measured contracts of src/library/assets that describe this asset (by their names), if there are any. */
    contracts?: readonly string[];
    /** The ids of the catalogue it was made from (docs/design/records/04-structure-tables.md). */
    catalogue: readonly string[];
}

/** The marker of a component placed in the app that is not in the library: Placement.asset is NEW: and the component's name (case 3 of docs/design/library/01-library-system.md). */
export const NOT_IN_LIBRARY = "NEW:";

/** Where an asset stands in the app: a card, under a chapter, a page, a system. */
export interface Placement {
    asset: string;
    variant?: string;
    system: string;
    page?: string;
    chapter?: string;
    tile?: string;
    card?: string;
    position?: number;
}

/**
 * The levels above the assets. A family is the first level: every component in it has the same characteristics.
 * A group is the second level inside a family: its components share more. Below the group are the asset and its
 * variants, which differ further. `shared` are the parts of the look that every component of the level has; they
 * are checked against the looks of the components.
 */
export interface Group {
    /** HOLD.CEL: the family code, a dot and three capital letters. */
    code: string;
    name: string;
    description: string;
    characteristics: readonly string[];
    shared?: Partial<Pick<Look, "fontSize" | "corners" | "border">>;
}

export interface Family {
    /** HOLD, READ, CTRL, MARK, FRAME. */
    code: string;
    name: string;
    description: string;
    characteristics: readonly string[];
    shared?: Partial<Pick<Look, "fontSize" | "corners" | "border">>;
    groups: readonly Group[];
}

export interface Library {
    variables: readonly Variable[];
    assets: readonly Asset[];
    families?: readonly Family[];
}

/** One line of the library log: every change to an asset (added, edited, placed, moved, removed). */
export interface LibraryLogEntry {
    date: string;
    asset: string;
    change: "added" | "edited" | "placed" | "moved" | "removed";
    what: string;
    /** Where it is placed, or from where to where it moved, or where it was removed from. */
    where?: string;
}

/** One line of the app structure log: every change of the tables. */
export interface AppLogEntry {
    date: string;
    change: "placed" | "moved" | "removed" | "edited";
    where: string;
    asset?: string;
    /** True when the asset is not in the library (case 3 of docs/design/library/01-library-system.md). */
    notInLibrary: boolean;
    what: string;
}
