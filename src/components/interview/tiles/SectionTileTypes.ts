import { ReactNode } from "react";
import { InfoPoint } from "../fields/InfoNote.tsx";
import type { PageStatus } from "../../../framework/engine/status/PageStatus";

/**
 * One tile of a SectionTiles grid (docs/08-design/02-layout-rules.md, "Section tiles
 * and dialog").
 */
export interface SectionTile {

    id: string;

    /** Called when the tile's dialog has been left: takes the tile's card away where it holds nothing the user wrote (a Theme left untitled and empty). */
    discardIfBlank?: () => void;

    /** The section's name: the tile's one centred title. */
    title: string;

    /**
     * The tile's cards are shown in their dialog (Delivery's cards, in the dialog itself) instead of ONLY as floating cards. Every other kind of card
     * (Resource, Activity, Partner, Provider, channel and finished ones) is presented one way: floating (see `cardsFloatOnly`).
     */
    keepDialog?: boolean;

    /** For each line of `items`, what an incomplete card behind it lacks (a tile of counts -- Inventory --, which has no links to read it from). */
    itemAlerts?: readonly (readonly string[] | undefined)[];

    /** Whether a card of this tile was made by / is linked from a Customer Channel: its floating card then takes the channel's colour (CHANNEL_TILE_HUE). */
    isChannelCard?: (cardId: string) => boolean;

    /** A section tile whose dialog is a VIEW of category tiles (SectionView): it always opens that view, whatever number of cards it holds. */
    view?: boolean;


    /** A card opened from this tile's own dialog carries no box name above it: the dialog's heading says it (Customer Engagement; owner, 2026-11-12 17:33: "Remove the section Tab, there is no need"). */
    bareCards?: boolean;

    /** The section's content, drawn only while its dialog is open. */
    content: () => ReactNode;

    /** The section whose answer the tile holds, where it stands in another section's chapter (the Legal Entity's Registrations & Expenses on the Identity System's
        one page): its notes, search and Glossary keys stay that section's (fieldMarks.tsx). */
    section?: number;

    /** The title in sentence case (only its first letter a capital), not in capitals. */
    sentence?: boolean;

    /** One of a page's LARGE tiles (two of them side by side, as large as the four of a 2 x 2 page): every tile of the set carries it. */
    large?: boolean;

    /** The tile's own picture, drawn under its title in place of a list (a colour as a square block, a typeface's specimen). */
    picture?: ReactNode;

    /**
     * A tile of cards made from a Customer Channel: its own hue (the tile
     * and its dialog), apart from the user's own cards.
     */
    channel?: boolean;

    /** The tile's own hue, and its dialog's, where the tiles of one frame are each of their own colour (System Selection's Capabilities, owner, 2026-11-22). */
    hue?: number;

    /** A symbol before the tile's title, on its line (a Capability's icon: owner, 2026-11-22 21:10 UTC+2, "The symbols next to their titles"). */
    titleIcon?: string;
    /** A symbol under the title's words, the size of the app's logo (a Capability's: owner, 2026-11-22 21:39 UTC+2). */
    titleMark?: string;

    /** The tile's own colour where a hue alone cannot tell two tiles apart (the Capabilities: Foundation's midnight and Organisation's blue share a hue). */
    colour?: string;

    /** What a link calls this tile (see jumpTo.ts): `data-anchor`, space separated. */
    anchor?: string;

    /** The id of the Sections rail's item that stands for this tile (a column page drawn as tiles): `data-rail`. */
    rail?: string;

    /** The rail ids of the other sections this tile holds (a pair's second text, a section drawn in its dialog, a page's section drawn on another page), so a
     *  link to any of them opens this tile (`data-also`; Design 2 s10, "Every internal link opens the exact card"). */
    also?: readonly string[];

    /** The ids of the cards inside, so a link to one of them opens this tile (`data-holds`). */
    holds?: readonly string[];

    /**
     * The section holds no cards yet: a small "+" is drawn under the title (decorative; the
     * tile is described as "No items yet"). Opening it shows the creation interface.
     */
    empty?: boolean;

    /**
     * What the section includes, listed under the title in small text (the founders and their
     * rates, the subcategories, the cards' names ...): a decoration of the tile, said again in
     * its accessible name. Not drawn while the tile is `empty`.
     */
    items?: readonly string[];

    /** How each line of `items` is drawn (same order): an empty one (no card in it) is faded; the Channel line is teal; a line with cards a channel made carries a second, teal bullet. */
    itemMarks?: readonly (ItemMark | undefined)[];

    /**
     * The grey tile of the finished ones (Infrastructure's Completed activities): a neutral grey ground and border
     * and grey text, as everything completed is drawn; its dialog is grey too.
     */
    completed?: boolean;

    /**
     * Placed AFTER the others, beside the last of them in the final row (Infrastructure's Completed tile, right of "Sales &
     * Customer"), and not counted in the group's shape: see tailPlacement.
     */
    tail?: boolean;

    /**
     * Where each item of `items` leads when it is pressed (the lists on the tiles are real controls): `{ card }` opens that
     * card ALONE as a floating card, `{ box }` opens the section's dialog on that subcategory; an item without one (or a tile
     * without `links`) is plain text. (A list holds every item and scrolls; there is no "+N more".)
     */
    links?: readonly (TileLink | undefined)[];

    /** The ids of the cards behind each subcategory a `{ box }` link names (so a tile can tell which of its lines hold an incomplete card). */
    boxHolds?: Readonly<Record<string, readonly string[]>>;

    /** The card `{ card }` names, drawn in the floating card; null once it is gone (the floating card closes). */
    cardFor?: (id: string) => ReactNode;

    /** What the tile's floating cards are called above them (their group, one card each, so singular: "Profile", "Competitor"), where it is not the tile's own title. */
    group?: string;

    /** The same, by card, where a tile's cards are of several groups. */
    groupFor?: (id: string) => string;

    /** The title above a card where its own state names it (a completed activity floats under "Completed"): it comes before every other title. */
    captionFor?: (id: string) => string | undefined;

    /** A card's own hue where its tile holds cards of several origins (the Inventory's: Infrastructure's, Offering's, a channel's): the card floats in the hue its tile has. */
    hueFor?: (id: string) => number | undefined;

    /** A card's own name as its name cell holds it ("" where it has none yet): what its bullet in the carousel's rail says. */
    nameFor?: (id: string) => string;

    /** A card that has a parent or a child (a requirement and the expense it made) is drawn with it: the parent above, the child under it, whichever was pressed. */
    pairOf?: (id: string) => { parent: { id: string; caption: string }; child: { id: string; caption: string } } | null;

    /** The look of its floating cards: one look, one width for every card, a founder's too (layout rules section 10, "One card"). */
    cardKind?: "card";

    /** The look of ONE card where the tile holds cards of several looks (the "Inventory" tile: a founder's, the Workspace's form, any other). */
    kindFor?: (id: string) => "card";

    /**
     * Pressing the tile opens this card alone as a floating card, with no dialog around it (the Workspace: its form,
     * centred over its group of tiles).
     */
    direct?: string;

    /**
     * Its dialog would show nothing but its cards (no suggestion, no "+", no other part): with ONE card, pressing the tile opens that card floating, with
     * no dialog for a single card (owner, 2026-11-14 13:54: "If there is only a single floated card, there is no reason to create a dialogue card").
     */
    lone?: boolean;

    /** A tile that is not in use yet (a channel not chosen): faded; pressing it does `press` instead of opening a dialog. */
    inactive?: boolean;
    /** Its dialog covers the page (the Roadmap's), as wide as the widest dialogs are, not the width of the card the tile stands in. */
    wide?: boolean;
    /**
     * A DIAGRAM TILE: a category of its own among the Master Tiles. It stands for a drawing that opens in its dialog (the Roadmap, a Gantt diagram),
     * not for a list of what the section holds: a wide banner with a large title and no list, not a square of the page's tile size.
     */
    diagram?: boolean;
    press?: () => void;

    /** The "+" makes the card and opens the tile's DIALOG on it (its box is the new card's id): the card stands where the dialog shows its cards, with no floating card. */
    addOpensDialog?: boolean;

    /** A "+" at the tile's lower right that does this (adds what the tile holds, then the tile opens), for a tile whose items are not cards. */
    plus?: () => void;

    /** A "+" box at the tile's lower right adds a card here and opens it as a floating card (never on an empty-to-be tile of another kind). */
    add?: TileAdd;

    /** Called when a floating card of this tile opens (a founder's Responsibilities start folded). */
    opening?: () => void;

    /** The tile's "i" note: said after the caption of its floating cards (its dialog's header carries it as well). */
    note?: InfoPoint[];

    /** A card's own note where it differs from the tile's (a resource group: the note of the subcategory the card is in). */
    noteFor?: (id: string) => InfoPoint[] | undefined;

}


/** Where an item of a tile's list leads. */
/** Where a line of a tile leads: a card floating, a box of its dialog, or another page (`go`: a Capability's System opens its Introduction). */
export type TileLink = { card: string } | { box: string } | { go: () => void };


/** What a tile can add: a card of its own kind, appended to its list. */
export interface TileAdd {

    /** What is added, title case: "Activity" (the box is named "Add Activity to <tile>"). */
    label: string;

    disabled?: boolean;

    /** Creates a blank card and returns its id (it is opened at once). */
    onAdd: () => string;

    /** Where a card made by the "+" tile is opened where no floating card is (a card shown in its place among the others): it is given the new id. */
    onOpen?: (id: string) => void;

    /** True while the card still holds nothing the user wrote. */
    isBlank: (id: string) => boolean;

    /** Removes these cards (a blank one is removed when its floating card is closed). */
    onRemove: (ids: string[]) => void;

}


/** The rail of an inner level of a dialog (the categories of a section, the groups of a category, a dialog's sections): its bullets say the names of the level's own tiles, and replace the page's while the level is open. */
export interface DialogRail {
    items: readonly { id: string; label: string }[];
    current: number;
    go: (id: string) => void;
}


/** The "i" note a view carries in the dialog's header: what it is called and its points (InfoNote). */
export interface CrumbNote {
    label: string;
    points: InfoPoint[];
    /** The dates the view runs in (an Activities category: "FROM 01/04/2025"), said on the title band after its count, in the count's style (DialogHeading). */
    aside?: string;
}


/** The marks of one line of a tile's list (see SectionTile.itemMarks). */
export interface ItemMark {
    /** THE LINE'S SYMBOL WHEN ROOM RUNS SHORT (a Resources category's: data/resourceIcons.ts): where the list cannot show every line, and every line has one, the
     * tile shows these symbols in a grid instead of the names (TileList, data-symbols), each named in its tooltip. */
    symbol?: string;
    /** The category or group holds no card: its line (text and bullet) is drawn 75% transparent. */
    empty?: boolean;
    /** The Channel line of Offering's Resources: its text and bullet in the channel's teal. */
    teal?: boolean;
    /** A card an Offering made (Infra spec §4, "One colour for the cards an Offering made"): its text and bullet in the primary blue, as a channel's card's in teal. */
    made?: boolean;
    /** The line holds cards made by a Customer Channel: a second bullet, in the channel's teal, beside the first. */
    channel?: boolean;
    /** On a column page's tile (text, no bullets): this line is one of a list, so it has its bullet. */
    bullet?: boolean;
    /** On a column page's tile: this line is centred, with no bullet (a name alone, a date). */
    centre?: boolean;
    /** This line has no bullet (the state a list starts with). */
    plain?: boolean;
    /** A hairline stands under this line: it ends one topic of the list and the next begins (the Strategic Period's dates, then its Themes). */
    rule?: boolean;
    /** A small symbol before this line, in place of its bullet (a System's icon on its Capability's tile). */
    icon?: string;
    /** Its bullet drawn as a status (○ not started, ◐ in progress, ● defined: status-shape.css), the Pages rail's and the System list's (a System on its Capability's tile). */
    status?: PageStatus;
    /** The line's tooltip, where it says more than the line (the full words of an abbreviation: "Key Performance Indicators" for KPI). */
    tip?: string;
}


/** Where a floating card is centred: the card of the page the tile stands in (its column), or -- the Workspace -- the tile's group. */
export type FloatingCentre = "column" | "group";


export interface FloatingOpen {
    tileId: string;
    id: string;
    /** The control that opened it: the focus returns to it. */
    opener: HTMLElement;
    /** The button pressed to open it where that was inside a dialog (a card's box): the one that carries the halo while the card is open. */
    pressed?: HTMLElement | null;
    /** What it is centred over. */
    anchor: HTMLElement | null;
    /** Opened by pressing a LINK (a tile's link line, a card's link symbol) rather than its own tile or box: a linked pair is then drawn together. */
    linked?: boolean;
    /** Opened from the Inventory or the Completed tile: alone, no carousel. */
    alone?: boolean;
    /** Opened from a card that stays open (a founder's responsibility): drawn BELOW that card, as a pair (StackUnderContext). */
    under?: boolean;
    /** Added by the "+" box a moment ago: removed again on closing while it is still completely blank. */
    fresh: boolean;
    /** What the box name above the card says where it is not the tile's title (a subcategory's name). */
    caption?: string;
    /** Who removes the card again when it is left blank, where it was not the tile's own "+" (a subcategory box's). */
    remover?: TileAdd;
    /** The cards of the box it was opened from (a group's, inside a category): its arrows and rail go through these, not the whole tile's. */
    siblings?: readonly string[];
}


/** What the arrows beside a card or a dialog do: go to the previous or the next one (a carousel, round the ends). */
export interface CarouselStep {
    /** What is stepped through ("card", "section"): the arrows' names. */
    what: string;
    previous: () => void;
    next: () => void;
    /**
     * Every one of the list, in its order, with the name its bullet's tooltip says: the rail of bullets under the arrows (one for each; this one's lit),
     * as the page's own rails -- any arrows that step through a list carry one.
     */
    items?: readonly { id: string; label: string; missing?: boolean }[];
    /** This one's place in `items`. */
    current?: number;
    /** Goes to the one of `items` with this id. */
    go?: (id: string) => void;
}


/** One card of a floating stack: the box name above it (its caption), its kind (its width) and the card. */
export interface FloatingItem {
    key: string;
    /** The name of the tile or box the card belongs to ("Operational", "Providers"): drawn centred ABOVE the card, outside it. */
    caption: string;
    kind: "card";
    node: ReactNode;
    /** The card's own colour where it differs from its stack's (a card of Offering's Capability opened from a founder's card keeps the Offering's). */
    hue?: number;
    /** The box's "i" note, after the caption's words (what the dialog's header carries when the box is opened that way). */
    note?: InfoPoint[];
}

/** A card or a section asked for from elsewhere (another card, a link that lands on a card: jumpTo.ts); the page's tiles answer it. */
export const OPEN_EVENT = "section-tiles:open";

export interface OpenRequest { card?: string; tile?: string; box?: string; /** The tile by its anchor, where two sections share a tile id (Page 3's two Activities tiles): its dialog opens. */ anchor?: string; /** A card just made: left blank, it is taken away when it is closed. */ fresh?: boolean; /** Opened from the Inventory or the Completed tile: the card alone, with no arrows and no rail, as every card opened from them. */ alone?: boolean; /** Opened from a card that stays open: stacked below it (StackUnderContext). */ under?: boolean }
