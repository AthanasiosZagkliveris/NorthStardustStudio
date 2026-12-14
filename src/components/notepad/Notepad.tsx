import { KeyboardEvent, useEffect, useMemo, useRef, useState } from "react";
import FoldHead from "../controls/FoldHead";
import { useRuleLevel } from "../../hooks/useRuleLevel";
import { useTopSidePanel } from "../../hooks/useTopSidePanel";
import ChipOpen from "../controls/ChipOpen.tsx";
import SuggestionOption from "../controls/SuggestionOption.tsx";
import NavArrow from "../controls/NavArrow.tsx";
import BackButton from "../controls/BackButton.tsx";
import NotesField from "../interview/fields/NotesField.tsx";
import { OptionalField } from "../interview/cards/BusinessCardFields.tsx";
import AddButton from "../controls/AddButton.tsx";
import RemoveButton from "../controls/RemoveButton.tsx";
import CardFrame from "../controls/CardFrame.tsx";
import CardTitleRow from "../controls/CardTitleRow.tsx";
import TickCell, { TimeTick } from "../controls/TickCell.tsx";
import NameCell from "../interview/cards/NameCell.tsx";
import { useNavigate } from "react-router-dom";

import { useEscapeCloses } from "../interview/fields/useEscapeCloses";
import { NotepadService, noteIsBlank, type Note, type NoteLink } from "../../services/NotepadService";
import { UndoService } from "../../services/UndoService";
import { markFieldsHot } from "./NotedHover";
import { OrganizationService } from "../../services/OrganizationService";
import { CardNotesService } from "../../services/CardNotesService";
import ResponsibilityFilter from "../interview/fields/ResponsibilityFilter.tsx";
import WorkbookTools from "../workbook/WorkbookTools.tsx";
import { parseFieldKey, registeredFields } from "../../framework/engine/fields/FieldKeys";
import { consumeKey } from "../interview/fields/consumeKey";
import DateCellInput, { isoToDisplay } from "../interview/fields/DateCellInput";
import { PreferencesService } from "../../services/PreferencesService";

import TextLink from "../interview/fields/TextLink.tsx";
import PickCancel from "./PickCancel.tsx";
import { useNotepad } from "./useNotepad";
import { deviceText } from "../../data/deviceWords.ts";
import { useTouch } from "../controls/touch.ts";
export { useNotepad } from "./useNotepad";
export { WorkbookButton, openWorkbook, type WorkbookState } from "./WorkbookButton";

/*
    THE NOTEPAD (NotepadService.ts): the header's "Notes" button, the
    panel it opens on the right, and picking a field or card to link.

    The panel slides in from the right OVER the page, between the
    header and the footer: the page does not narrow or move under it,
    and stays clickable -- a field is linked by clicking it -- so a
    click on the page never closes it. It stays open while the person
    works, from page to page, until closed (its arrow, the Notes
    button, or Escape).

    THE WORKBOOK (owner, 2026-11-09: "Card Notes and Notes tool are
    different. Card Notes in the Workbook, Notes Tool as before"): the
    header's "Workbook" button opens the Workbook page
    (pages/Workbook.tsx), whose first tab is the Card Notes
    (WorkbookCardNotes: the Notes text of every card); the person's
    own notes stay here, in the Notes tool.
*/

/* The places module reads every System's Framework: loaded when the
   notepad first needs it, never with the page that shows the button. */
type Places = typeof import("./notepadPlaces");
let placesModule: Promise<Places> | null = null;
function places(): Promise<Places> {
    placesModule ??= import("./notepadPlaces");
    return placesModule;
}

/** A box that grows with what is in it, for a note. */
function NoteText({ note, onKey, textRef }: {
    note: Note;
    onKey: (event: KeyboardEvent<HTMLTextAreaElement>, element: HTMLTextAreaElement) => boolean;
    textRef: (element: HTMLTextAreaElement | null) => void;
}) {

    // (THE SHARED NOTES FIELD (owner, 2026-12-08: "For the Notes field (and generally), you should use the existed Notes component!"; 2026-12-09, item 3: "I have
    // said to be used only the same components! The notes field on the calendar and Notes panel are not the same"): the cards' own optional Notes (OptionalField,
    // part "note": its tick and "Notes" (no "i": owner, 2026-12-09), its box while ticked), holding NotesField -- its list writing, no words in the box before the user types;
    // "#" links a place, as the "i" says.)
    return (
        <OptionalField label="Notes" filled={note.text.trim() !== ""} onClear={() => NotepadService.setText(note.id, "")} part="note">
            <NotesField
                elementRef={textRef}
                className="notepad-note-text"
                ariaLabel="Note"
                rows={2}
                value={note.text}
                onChange={(text) => NotepadService.setText(note.id, text)}
                onKeyDown={(event) => {
                    if (onKey(event, event.currentTarget)) {
                        consumeKey(event);
                    }
                }}
            />
        </OptionalField>
    );

}

/** A moment as the app writes dates (the user's presentation) and the hour: "12/03/2027 14:05". */
export function noteMomentText(moment: number | Date): string {
    const at = new Date(moment);
    const two = (n: number) => String(n).padStart(2, "0");
    const iso = at.getFullYear() + "-" + two(at.getMonth() + 1) + "-" + two(at.getDate());
    return isoToDisplay(iso, PreferencesService.getDateFormat()) + " " + two(at.getHours()) + ":" + two(at.getMinutes());
}

/** "#query" just before the caret, if the person is naming a place. */
function hashQuery(box: HTMLTextAreaElement): { query: string; start: number } | null {
    const before = box.value.slice(0, box.selectionStart ?? box.value.length);
    const match = /(^|\s)#([^#\n]{0,40})$/.exec(before);
    return match ? { query: match[2], start: before.length - match[2].length - 1 } : null;
}

/**
 * ONE NOTE'S CARD, wherever a note is read or written: the Notes panel and a day of the Calendar (owner, 2026-12-07 11:26 UTC+2: "Use existed components
 * (Notes)"). A CardFrame (its 12px room, its title band, its x at the top right): its name on the title line, then when it was recorded, its words, its links,
 * "Link a field", and its Date and Time, each a tick with its label beside its cell (TickCell). `onClose` (a Calendar day): Escape folds it back to its line.
 */
export function NoteCard({ note, focused, onClose }: { note: Note; focused: boolean; onClose?: () => void }) {


    const touch = useTouch();
    const navigate = useNavigate();
    const [suggestions, setSuggestions] = useState<Awaited<ReturnType<Places["findPlaces"]>> | null>(null);
    const [active, setActive] = useState(0);
    const [available, setAvailable] = useState<Record<string, boolean>>({});
    // What each link's chip says, worked out from its key (linkDetail).
    const [details, setDetails] = useState<Record<string, { number: string; name: string }>>({});
    const box = useRef<HTMLTextAreaElement | null>(null);
    const card = useRef<HTMLDivElement | null>(null);
    // A note links only into the Organization it belongs to.
    const organizationId = note.organizationId || null;
    const current = OrganizationService.getSelected();

    useEffect(() => {
        if (focused && typeof card.current?.scrollIntoView === "function") {
            card.current.scrollIntoView({ block: "nearest" });
        }
    }, [focused]);

    useEffect(() => {
        let live = true;
        places().then(module => {
            if (live) {
                setAvailable(Object.fromEntries(note.links.map(link => [link.id, module.linkAvailable(link)])));
                setDetails(Object.fromEntries(note.links.map(link => [link.id, module.linkDetail(link)])));
            }
        });
        return () => { live = false; };
    }, [note.links]);

    function refresh(element: HTMLTextAreaElement) {
        const found = hashQuery(element);
        if (!found || !organizationId) {
            setSuggestions(null);
            return;
        }
        places().then(module => {
            setSuggestions(module.findPlaces(organizationId, found.query));
            setActive(0);
        });
    }

    function choose(index: number) {
        const element = box.current;
        const place = suggestions?.[index];
        if (!element || !place) {
            return;
        }
        const found = hashQuery(element);
        if (found) {
            // The "#name" typed becomes the chip: out of the text.
            const caret = element.selectionStart ?? element.value.length;
            NotepadService.setText(note.id, (element.value.slice(0, found.start) + element.value.slice(caret)).replace(/\s+$/, (tail) => tail.includes("\n") ? "\n" : ""));
        }
        NotepadService.addLink(note.id, place);
        setSuggestions(null);
        element.focus();
    }

    function onKey(event: KeyboardEvent<HTMLTextAreaElement>, element: HTMLTextAreaElement): boolean {
        if (suggestions && suggestions.length > 0) {
            if (event.key === "ArrowDown") {
                setActive(index => (index + 1) % suggestions.length);
                return true;
            }
            if (event.key === "ArrowUp") {
                setActive(index => (index - 1 + suggestions.length) % suggestions.length);
                return true;
            }
            if (event.key === "Enter" || event.key === "Tab") {
                choose(active);
                return true;
            }
        }
        if (event.key === "Escape" && suggestions) {
            setSuggestions(null);
            return true;
        }
        window.setTimeout(() => refresh(element), 0);
        return false;
    }

    const picking = NotepadService.view().pickingFor === note.id;
    // Gone while pointed at: nothing stays marked on the page.
    useEffect(() => () => markFieldsHot([]), []);

    // The fields and cards it links to in the open Organization.
    const linkedKeys = note.links
        .filter(link => link.organizationId === current && link.key)
        .map(link => link.key as string);
    // Fields can be picked only in the note's own Organization, while it is open.
    const canPick = !!organizationId && organizationId === current;
    const organizationName = (id: string) => OrganizationService.getSummary(id)?.name ?? "another organisation";

    return (
        <CardFrame
            className={"notepad-note" + (focused ? " notepad-note-focus" : "")}
            ref={card}
            data-note-id={note.id}
            // Pointed at, the fields and cards it links to are marked on the page (NotedHover.tsx).
            onMouseEnter={() => markFieldsHot(linkedKeys)}
            onMouseLeave={() => markFieldsHot([])}
            onFocus={() => markFieldsHot(linkedKeys)}
            onKeyDown={onClose ? (event) => {
                if (event.key === "Escape" && !event.defaultPrevented && !suggestions) {
                    consumeKey(event);
                    onClose();
                }
            } : undefined}
            onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                    markFieldsHot([]);
                    // An empty note is taken away when it is left (owner, 2026-11-09: "empty notes should be removed"); never while it is picking a field.
                    const now = NotepadService.notes().find(entry => entry.id === note.id);
                    if (now && noteIsBlank(now) && NotepadService.view().pickingFor !== note.id) {
                        NotepadService.removeNote(note.id);
                    }
                }
            }}
        >

            {/* The title line: the note's name, then its x, at once, and the undo toast offers it back; an empty note just goes. */}
            <CardTitleRow className="notepad-note-title" removeLabel="Delete note" onRemove={() => {
                const removed = NotepadService.removeNote(note.id);
                if (removed && (removed.note.text.trim() !== "" || !!removed.note.name?.trim() || removed.note.links.length > 0)) {
                    UndoService.offer("Note removed.", () => NotepadService.restoreNote(removed.note, removed.index));
                }
                onClose?.();
            }}>
                <NameCell value={note.name ?? ""} editing onChange={(next) => NotepadService.setName(note.id, next)} ariaLabel="Note name" placeholder="Name" empty="" />
            </CardTitleRow>

            {/* When the note was written: automatic, read-only. */}
            {note.createdAt > 0 && <p className="notepad-note-recorded">{"Recorded " + noteMomentText(note.createdAt)}</p>}

            <NoteText note={note} onKey={onKey} textRef={(element) => { box.current = element; }} />

            {suggestions && (
                <ul className="notepad-suggestions" role="listbox" aria-label="Places to link">
                    {suggestions.length === 0 && <li className="notepad-suggestion-empty">No place by that name</li>}
                    {suggestions.map((place, index) => (
                        <li key={place.kind + (place.key ?? place.sectionNumber ?? place.systemNumber)} role="option" aria-selected={index === active}>
                            <SuggestionOption
                                onMouseDown={(event) => event.preventDefault()}
                                onClick={() => choose(index)}
                                label={<>#{place.label}</>}
                                place={place.place}
                            />
                        </li>
                    ))}
                </ul>
            )}

            {note.links.length > 0 && (
                <ul className="notepad-chips" aria-label="Linked places">
                    {note.links.map(link => (
                        <li
                            key={link.id}
                            className={"notepad-chip" + (available[link.id] === false ? " notepad-chip-gone" : "")}
                            data-link-key={link.key}
                            data-link-organization={link.organizationId}
                            // A link alone marks only its own field.
                            onMouseEnter={() => markFieldsHot(link.key && link.organizationId === current ? [link.key] : [])}
                            onMouseLeave={() => markFieldsHot(linkedKeys)}
                        >
                            <ChipOpen
                                title={link.place || undefined}
                                disabled={available[link.id] === false}
                                onClick={() => places().then(module => module.openLink(navigate, link))}
                                /* "#" and where it is in numbers; under it, the field's own name. */
                                tag={<># <span className="notepad-chip-number">{details[link.id]?.number ?? linkNumber(link)}</span></>}
                                description={<>
                                    {details[link.id]?.name ?? ""}
                                    {link.organizationId !== note.organizationId && (
                                        <span className="notepad-chip-organization"> · {organizationName(link.organizationId)}</span>
                                    )}
                                    {available[link.id] === false && <span className="notepad-chip-gone-word"> · No longer available</span>}
                                </>}
                            />
                            <RemoveButton
                                aria-label={"Remove link " + link.label}
                                onClick={() => NotepadService.removeLink(note.id, link.id)} />
                        </li>
                    ))}
                </ul>
            )}

            <div className="notepad-note-actions">
                {/* The Date: ticked, the day stands beside its label, and the note stands on that day of the Calendar; on a day, the Time too, optional. In a day of the
                    Calendar the day is the note's already: no Date there (owner, 2026-12-08: "No need to present on the Calender (Note card) a Date field"). */}
                {!onClose && (
                    <TickCell label="Date" className="notepad-date" on={!!note.date} onTick={(next) => {
                        const now = new Date();
                        const two = (n: number) => String(n).padStart(2, "0");
                        NotepadService.setDate(note.id, next ? now.getFullYear() + "-" + two(now.getMonth() + 1) + "-" + two(now.getDate()) : "");
                    }}>
                        <DateCellInput ariaLabel="Note date" value={note.date ?? ""} onChange={(next) => NotepadService.setDate(note.id, next)} />
                    </TickCell>
                )}
                {note.date && <TimeTick ariaLabel="Note time" value={note.time ?? ""} onChange={(time) => NotepadService.setTime(note.id, time)} />}
                {/* "Link a field" last (owner, 2026-12-08: "place the Link a field at the bottom part"). */}
                {canPick && (
                    <TextLink
                        type="button"
                        className="notepad-text-button"
                        aria-pressed={picking}
                        onClick={() => NotepadService.pick(picking ? null : note.id)}
                    >
                        {picking ? deviceText("Picking: click a field or card", touch) : "Link a field"}
                    </TextLink>
                )}
            </div>

        </CardFrame>
    );

}

interface NoteGroupValue {
    /** The Organization's id, or "" for General. */
    id: string;
    name: string;
    notes: Note[];
    current: boolean;
}

/**
 * The notes by the Organization they were written in: the open one
 * first, the others after in the Organizations' order, then General
 * (written with none open).
 */
function noteGroups(notes: Note[]): NoteGroupValue[] {
    const current = OrganizationService.getSelected() ?? "";
    const known = OrganizationService.list();
    const ids = [...new Set(notes.map(note => note.organizationId))];
    const rank = (id: string) => id === current ? -1 : id === "" ? known.length + 1 : Math.max(0, known.findIndex(entry => entry.id === id));
    return ids.sort((one, other) => rank(one) - rank(other)).map(id => ({
        id,
        name: id === "" ? "General" : OrganizationService.getSummary(id)?.name ?? "A removed Organisation",
        notes: notes.filter(note => note.organizationId === id),
        current: id === current && id !== ""
    }));
}

/** One Organization's notes: open when it is the open one, folded otherwise, with its count. */
function NoteGroup({ group, focusNoteIds }: { group: NoteGroupValue; focusNoteIds: string[] }) {
    const focused = group.notes.some(note => focusNoteIds.includes(note.id));
    const [open, setOpen] = useState(group.current || focused);
    const id = "notepad-group-" + (group.id || "general");
    return (
        <section className="notepad-group" aria-label={group.name}>
            <FoldHead className="notepad-group-head" open={open} label={group.name} name={group.name} count={group.notes.length} onToggle={() => setOpen(current => !current)} />
            {open && (
                <div className="notepad-group-notes" id={id}>
                    {group.notes.map(note => (
                        <NoteCard key={note.id} note={note} focused={focusNoteIds.includes(note.id)} />
                    ))}
                </div>
            )}
        </section>
    );
}

/**
 * A new note in view where it is typed (owner, 2026-12-13: "When tapping to create a note, the card should get at that level"): its text box
 * takes the focus without the browser's own jump, the card scrolls into the list's view, and again once a phone's keyboard has opened and
 * shrunk the window (visualViewport), so it stands above the keyboard. Design 2 s10.
 */
export function showNewNote(panel: HTMLElement | null, id: string): void {
    const card = panel?.querySelector<HTMLElement>(`[data-note-id="${id}"]`);
    if (!card) {
        return;
    }
    card.querySelector<HTMLTextAreaElement>(".notepad-note-text")?.focus({ preventScroll: true });
    const show = () => card.scrollIntoView?.({ block: "nearest" });
    show();
    const viewport = window.visualViewport;
    if (viewport) {
        const again = () => { show(); viewport.removeEventListener("resize", again); };
        viewport.addEventListener("resize", again);
        window.setTimeout(() => viewport.removeEventListener("resize", again), 1000);
    }
}

/** The panel: every note, newest first, by Organization, with its links (the Card Notes are the Workbook page's, WorkbookCardNotes). */
export function NotepadPanel() {

    const { notes, view } = useNotepad();
    const panel = useRef<HTMLElement | null>(null);
    // Escape closes it -- and only it: the key goes no further (the side panels' one Escape, useEscapeCloses); not while a field is being linked.
    useEscapeCloses(view.open, () => NotepadService.close(), () => !!NotepadService.view().pickingFor);

    // (Its head's rule level with the page title's: useRuleLevel.)
    const head = useRef<HTMLDivElement | null>(null);
    useRuleLevel(head, view.open);
    useTopSidePanel("notes", view.open);

    if (!view.open) {
        return null;
    }

    return (
        <aside className="notepad-panel" aria-label="Notes" ref={panel}>

            {/* The head: the fold arrow at the panel's inner edge and "Notes" at its outer one, the Calendar's head mirrored (owner, 2026-11-23 16:19 UTC+2: "On
                the Notes right side panel, swap the arrow with the title, to match the calendar"), the dividing line under them; "+ Add note" first under the line. */}
            <div className="notepad-head" ref={head}>
                <NavArrow direction="next" label="Close notes" className="page-arrow notepad-close" onClick={() => NotepadService.close()} />
                {/* (On a phone, upright or sideways, the head is every layer's: the Back arrow, the title 12px after it, on the title band (owner, 2026-12-03 13:19
                    UTC+2, his phone's Notes: "Instead of fixing you break the existed!"); notepad.css draws one of the two arrows by the screen.) */}
                <BackButton className="back-link notepad-top-back" onClick={() => NotepadService.close()} />
                <h2 className="notepad-title">Notes</h2>
            </div>

            <div className="notepad-list">
                <AddButton className="notepad-add"
                    onClick={() => {
                        const id = NotepadService.addNote(OrganizationService.getSelected() ?? "");
                        window.setTimeout(() => showNewNote(panel.current, id), 0);
                    }}
                >
                    + Add note
                </AddButton>
                {notes.length === 0
                    ? <p className="notepad-empty">Add a note, and link it to any page, card or field.</p>
                    : noteGroups(notes).map(group => group.current ? (
                        <div key={group.id} className="notepad-group-notes" aria-label={"Notes of " + group.name}>
                            {group.notes.map(note => (
                                <NoteCard key={note.id} note={note} focused={view.focusNoteIds.includes(note.id)} />
                            ))}
                        </div>
                    ) : (
                        <NoteGroup key={group.id || "general"} group={group} focusNoteIds={view.focusNoteIds} />
                    ))}
            </div>

        </aside>
    );

}

/** The cards around an element, innermost first, inside its page section (as FieldMark finds them). */
function anchorsOf(element: HTMLElement): string[] {
    const rail = element.closest<HTMLElement>("[data-rail]");
    const anchors: string[] = [];
    for (let at: HTMLElement | null = element.closest<HTMLElement>("[data-anchor]"); at; at = at.parentElement?.closest<HTMLElement>("[data-anchor]") ?? null) {
        if (rail && (at === rail || !rail.contains(at))) {
            break;
        }
        const token = (at.dataset.anchor ?? "").split(/\s+/)[0];
        // (A page of tiles is no card to unfold.)
        if (token && token !== "column-tiles") {
            anchors.push(token);
        }
    }
    return anchors;
}

/** Where a link is, in numbers, until its section is known (linkDetail): its System and page. */
function linkNumber(link: NoteLink): string {
    return [link.systemNumber, link.sectionNumber].filter(part => part !== undefined).join(".");
}

/** What a picked field or card becomes as a link. */
export function linkFor(element: HTMLElement, organizationId: string): Omit<NoteLink, "id"> | null {
    const key = element.dataset.fieldKey;
    const address = key ? parseFieldKey(key) : null;
    if (!key || !address) {
        return null;
    }
    const entry = registeredFields().find(candidate => candidate.key === key);
    const anchors = anchorsOf(element);
    // (A field in a tile's dialog: the tile, so a press on the link opens that dialog and shows the field.)
    const tile = element.closest<HTMLElement>(".section-tile-dialog[data-tile]")?.dataset.tile;
    return {
        organizationId,
        kind: "field",
        systemNumber: address.systemNumber,
        sectionNumber: address.sectionNumber,
        key,
        ...(anchors.length > 0 ? { anchors } : {}),
        ...(tile ? { tile } : {}),
        label: entry?.label ?? (element.querySelector(".field-label")?.textContent?.trim() || key),
        place: entry?.pageTitle ?? ""
    };
}

/**
 * PICKING A FIELD OR CARD: while a note waits for one, a banner says
 * so, the fields and cards that can be linked light up under the
 * pointer, and a click links the one under it -- and edits nothing:
 * the click (and the press before it) goes no further. Escape
 * cancels (on a touch screen, the banner's Cancel).
 */
export function NotepadPicker() {

    const { view } = useNotepad();
    const noteId = view.pickingFor;
    const touch = useTouch();

    useEffect(() => {

        if (!noteId) {
            return;
        }

        const root = document.documentElement;
        root.classList.add("notepad-picking");
        let hovered: HTMLElement | null = null;

        const target = (event: Event): HTMLElement | null => {
            const element = event.target as HTMLElement | null;
            if (!element || element.closest(".notepad-panel, .notepad-pick-banner")) {
                return null;
            }
            return element.closest<HTMLElement>("[data-field-key]");
        };

        const onOver = (event: MouseEvent) => {
            const next = target(event);
            if (next !== hovered) {
                hovered?.removeAttribute("data-pick-hover");
                hovered = next;
                hovered?.setAttribute("data-pick-hover", "");
            }
        };

        const onPress = (event: MouseEvent) => {
            if (target(event)) {
                event.preventDefault();
                event.stopPropagation();
            }
        };

        const onClick = (event: MouseEvent) => {
            const element = target(event);
            if (!element) {
                return;
            }
            event.preventDefault();
            event.stopPropagation();
            const organizationId = OrganizationService.getSelected();
            const link = organizationId ? linkFor(element, organizationId) : null;
            if (link) {
                NotepadService.addLink(noteId, link);
            }
            NotepadService.pick(null);
        };

        const onKey = (event: globalThis.KeyboardEvent) => {
            if (event.key === "Escape") {
                consumeKey(event);
                NotepadService.pick(null);
            }
        };

        document.addEventListener("mouseover", onOver, true);
        // (A tile answers the press itself, the pointer's down and up as well as the click: while picking, none of them reaches it.)
        document.addEventListener("pointerdown", onPress, true);
        document.addEventListener("pointerup", onPress, true);
        document.addEventListener("mouseup", onPress, true);
        document.addEventListener("mousedown", onPress, true);
        document.addEventListener("click", onClick, true);
        window.addEventListener("keydown", onKey, true);

        return () => {
            root.classList.remove("notepad-picking");
            hovered?.removeAttribute("data-pick-hover");
            document.removeEventListener("mouseover", onOver, true);
            document.removeEventListener("pointerdown", onPress, true);
        document.removeEventListener("pointerup", onPress, true);
        document.removeEventListener("mouseup", onPress, true);
        document.removeEventListener("mousedown", onPress, true);
            document.removeEventListener("click", onClick, true);
            window.removeEventListener("keydown", onKey, true);
        };

    }, [noteId]);

    if (!noteId) {
        return null;
    }

    // (A touch screen has no Escape: its banner ends in a Cancel, Interface 9 s6.)
    return (
        <div className="notepad-pick-banner" role="status">
            {touch ? "Tap a field or card to link it" : "Click a field or card to link it · Esc to cancel"}
            {touch && <PickCancel onCancel={() => NotepadService.pick(null)} />}
        </div>
    );

}

/**
 * THE CARD NOTES (the Workbook page's first tab, owner 2026-11-09): the Notes text of every card of the open Organisation, one row each
 * (the card's name, the page it stands on, the text), under a funnel that chooses which pages show, All first (at the end of the row under the
 * tabs, where the Glossary's funnel stands; only where there is more than one page). A press opens the card on its page.
 */
export function WorkbookCardNotes() {

    const organizationId = OrganizationService.getSelected() ?? "";
    const navigate = useNavigate();
    const [off, setOff] = useState<ReadonlySet<string>>(new Set());
    const all = useMemo(() => organizationId ? CardNotesService.collect(organizationId) : [], [organizationId]);
    const pages = [...new Set(all.map(note => note.page))];
    const shown = all.filter(note => !off.has(note.page));

    return (
        <section className="glossary-section workbook-card-notes" aria-label="Card Notes">
            {pages.length > 1 && (
                <WorkbookTools>
                    <ResponsibilityFilter
                        off={off}
                        options={pages}
                        label="Choose the pages whose card notes show"
                        // (ALL FIRST (owner, 2026-12-12: "Add an All tick box that should work as the total Review"): the total review's All, layout rules 12.)
                        allOption
                        onToggle={(page) => setOff(current => { const next = new Set(current); if (!next.delete(page)) { next.add(page); } return next; })}
                    />
                </WorkbookTools>
            )}
            {all.length === 0 && <p className="glossary-empty">No card notes yet. The Notes you write on a card show here, by page.</p>}
            {all.length > 0 && shown.length === 0 && <p className="glossary-empty">No card notes to show: the funnel leaves them all out.</p>}
            {shown.length > 0 && (
                <div className="notepad-group-notes">
                    {shown.map(note => (
                        <button
                            key={note.cardId}
                            type="button"
                            className="notepad-card-note"
                            title={"Open " + note.name}
                            onClick={() => places().then(module => module.openCard(navigate, organizationId, note.systemNumber, note.sectionNumber, note.cardId, "relevant-information"))}
                        >
                            <span className="notepad-card-note-name">{note.name}</span>
                            <span className="notepad-card-note-page">{note.page}</span>
                            <span className="notepad-card-note-text">{note.text}</span>
                        </button>
                    ))}
                </div>
            )}
        </section>
    );

}

