import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

import { LocalNotepadStore, NotepadService, notepadStorageKey, DEFAULT_PROFILE } from "../../services/NotepadService";
import { OrganizationService } from "../../services/OrganizationService";
import { clearFieldRegistry } from "../../framework/engine/fields/FieldKeys";
import { BusinessField } from "../interview/cards/BusinessCardFields";
import { FieldPageProvider } from "../interview/fields/fieldMarks";
import { NotepadPanel, NotepadPicker, WorkbookCardNotes, linkFor, noteMomentText } from "./Notepad";
import { CardNotesService } from "../../services/CardNotesService";
import ToolsMenu from "../menu/ToolsMenu";

/** Notes in the Menu (ToolsMenu.tsx). */
function pressNotes(name: string | RegExp = /^Notes/) {
    fireEvent.click(screen.getByRole("button", { name: "Menu" }));
    fireEvent.click(screen.getByRole("menuitem", { name }));
}
import { findPlaces, linkAvailable } from "./notepadPlaces";
import { UndoService } from "../../services/UndoService";
import { stylesheet } from "../../test/stylesheet";

beforeEach(() => {
    localStorage.clear();
    NotepadService.use(LocalNotepadStore);
});

afterEach(() => {
    cleanup();
    clearFieldRegistry();
    document.documentElement.className = "";
});

const place = (organizationId: string) => ({
    organizationId,
    kind: "field" as const,
    systemNumber: 3,
    sectionNumber: 1,
    key: "3.1:customer-segment-and-profile/seg-1/market-size-and-industry-outlook",
    anchors: ["seg-1"],
    label: "Market Size & Industry Outlook",
    place: "3. Business System → 1. Foundation"
});

describe("the notepad", () => {

    it("belongs to the person, not to an Organisation: kept under its own key, newest first", () => {
        const organization = OrganizationService.create("Lumen");
        const first = NotepadService.addNote();
        NotepadService.setText(first, "Ask the accountant");
        const second = NotepadService.addNote("");
        NotepadService.setText(second, "Check the market size");

        expect(NotepadService.notes().map(note => note.text)).toEqual(["Check the market size", "Ask the accountant"]);
        expect(localStorage.getItem(notepadStorageKey(DEFAULT_PROFILE))).toContain("Ask the accountant");
        expect(JSON.stringify(OrganizationService.exportDocument(organization.id))).not.toContain("Ask the accountant");

        // Read back from storage, as after a reload.
        NotepadService.use(LocalNotepadStore);
        expect(NotepadService.count()).toBe(2);
    });

    it("links a place once, finds the notes that link to a field, and forgets a removed link or note", () => {
        const organization = OrganizationService.create("Lumen");
        const note = NotepadService.addNote(organization.id);
        NotepadService.addLink(note, place(organization.id));
        NotepadService.addLink(note, place(organization.id));

        expect(NotepadService.notes()[0].links).toHaveLength(1);
        expect(NotepadService.notesLinking(organization.id, place(organization.id).key).map(entry => entry.id)).toEqual([note]);
        expect(NotepadService.notesLinking("another-org", place(organization.id).key)).toEqual([]);

        NotepadService.removeLink(note, NotepadService.notes()[0].links[0].id);
        expect(NotepadService.notes()[0].links).toHaveLength(0);
        NotepadService.removeNote(note);
        expect(NotepadService.count()).toBe(0);
    });

    it("says when a link no longer leads anywhere", () => {
        const organization = OrganizationService.create("Lumen");
        expect(linkAvailable({ ...place(organization.id), id: "l1", anchors: ["resource-group-workspace"] })).toBe(true);
        expect(linkAvailable({ ...place(organization.id), id: "l2", anchors: ["legal-requirement-requirement-x1y2z3"] })).toBe(false);
        OrganizationService.remove(organization.id);
        expect(linkAvailable({ ...place(organization.id), id: "l3" })).toBe(false);
    });

    it("names places by \"#\": Systems, pages and sections", () => {
        const labels = findPlaces("org-1", "Costs").map(entry => entry.label);
        expect(labels).toContain("5. Costs, Funding & Position");
        expect(findPlaces("org-1", "Business System")[0]).toMatchObject({ kind: "system", systemNumber: 3 });
    });

});

describe("the notepad on the page", () => {

    function page(organizationId: string) {
        return render(
            <MemoryRouter>
                <ToolsMenu organizationOpen focusable={false} />
                <NotepadPanel />
                <NotepadPicker />
                <FieldPageProvider organizationId={organizationId} systemNumber={3} sectionNumber={1} pageTitle="1. Foundation">
                    <section data-rail="customer-segment-and-profile">
                        <div data-anchor="seg-1">
                            <BusinessField label="Market Size & Industry Outlook">
                                <textarea aria-label="Market size" defaultValue="About 40,000 households" />
                            </BusinessField>
                        </div>
                    </section>
                </FieldPageProvider>
            </MemoryRouter>
        );
    }

    it("opens from Notes in the Menu, with the count, and closes on Escape", () => {
        const organization = OrganizationService.create("Lumen");
        OrganizationService.setSelected(organization.id);
        NotepadService.addNote();
        page(organization.id);

        pressNotes("Notes, 1 note");
        expect(screen.getByRole("complementary", { name: "Notes" })).toBeTruthy();

        act(() => { fireEvent.keyDown(window, { key: "Escape" }); });
        expect(screen.queryByRole("complementary", { name: "Notes" })).toBeNull();
    });

    it("deletes a note at once and offers it back, where it was, with its id, text and links", () => {
        const organization = OrganizationService.create("Lumen");
        OrganizationService.setSelected(organization.id);
        const older = NotepadService.addNote(organization.id);
        NotepadService.setText(older, "Ask the accountant");
        NotepadService.addLink(older, place(organization.id));
        const newer = NotepadService.addNote(organization.id);
        NotepadService.setText(newer, "Check the market size");
        NotepadService.addNote(organization.id);
        page(organization.id);
        pressNotes(/^Notes, 3 notes/);

        // An empty note just goes.
        act(() => { fireEvent.click(screen.getAllByRole("button", { name: "Delete note" })[0]); });
        expect(NotepadService.notes().map(note => note.id)).toEqual([newer, older]);
        expect(UndoService.current()).toBeNull();

        const kept = NotepadService.notes()[1];
        act(() => { fireEvent.click(screen.getAllByRole("button", { name: "Delete note" })[1]); });
        expect(screen.queryByRole("button", { name: "Delete note?" })).toBeNull();
        expect(NotepadService.notes().map(note => note.id)).toEqual([newer]);
        expect(UndoService.current()?.message).toBe("Note removed.");

        act(() => UndoService.undo());
        expect(NotepadService.notes()).toEqual([NotepadService.notes()[0], kept]);
        expect(NotepadService.notes().map(note => note.id)).toEqual([newer, older]);
    });

    it("links a picked field without editing it, and outlines the field as in your notes", () => {
        const organization = OrganizationService.create("Lumen");
        OrganizationService.setSelected(organization.id);
        const note = NotepadService.addNote(organization.id);
        page(organization.id);

        const box = screen.getByLabelText("Market size") as HTMLTextAreaElement;
        expect(box.classList.contains("is-noted")).toBe(false);

        act(() => { NotepadService.open(); });
        act(() => { fireEvent.click(screen.getByRole("button", { name: "Link a field" })); });
        expect(screen.getByRole("status").textContent).toBe("Click a field or card to link it · Esc to cancel");

        act(() => { fireEvent.mouseDown(box); fireEvent.click(box); });

        expect(box.value).toBe("About 40,000 households");
        expect(NotepadService.notes()[0].links[0]).toMatchObject({
            organizationId: organization.id,
            key: "3.1:customer-segment-and-profile/seg-1/market-size-and-industry-outlook",
            anchors: ["seg-1"],
            label: "Market Size & Industry Outlook"
        });
        expect(screen.queryByRole("status")).toBeNull();

        // The field is now drawn in your notes: its box outlined, and said so.
        expect(box.classList.contains("is-noted")).toBe(true);
        expect(box.getAttribute("aria-description")).toBe("In your notes");

        // And no longer once the link is removed.
        act(() => { NotepadService.removeLink(note, NotepadService.notes()[0].links[0].id); });
        expect(box.classList.contains("is-noted")).toBe(false);
    });

    it("on a touch screen ends the picking with the banner's Cancel, linking nothing", () => {
        const matchMedia = window.matchMedia;
        window.matchMedia = ((query: string) => ({ matches: true, media: query, addEventListener: () => {}, removeEventListener: () => {} })) as unknown as typeof window.matchMedia;
        try {
            const organization = OrganizationService.create("Lumen");
            OrganizationService.setSelected(organization.id);
            NotepadService.addNote(organization.id);
            page(organization.id);

            act(() => { NotepadService.open(); });
            act(() => { fireEvent.click(screen.getByRole("button", { name: "Link a field" })); });
            expect(screen.getByRole("status").textContent).toBe("Tap a field or card to link itCancel");

            act(() => { fireEvent.click(screen.getByRole("button", { name: "Cancel" })); });
            expect(screen.queryByRole("status")).toBeNull();
            expect(NotepadService.notes()[0].links).toEqual([]);
        } finally {
            window.matchMedia = matchMedia;
        }
    });

    it("shows a noted field's notes on hover and focus, and marks them and the field each way while the Notepad is open", () => {
        const organization = OrganizationService.create("Lumen");
        OrganizationService.setSelected(organization.id);
        const key = "3.1:customer-segment-and-profile/seg-1/market-size-and-industry-outlook";
        const link = { ...place(organization.id), key };
        for (const text of ["Check the census", "Ask the council", "Compare with Lyon"]) {
            const note = NotepadService.addNote(organization.id);
            NotepadService.setText(note, text);
            NotepadService.addLink(note, link);
        }
        page(organization.id);
        const box = screen.getByLabelText("Market size");
        expect(box.classList.contains("is-noted")).toBe(true);

        // Hovered: its notes, newest first, two and a count.
        act(() => { fireEvent.pointerOver(box); });
        const tip = screen.getByRole("tooltip");
        expect([...tip.querySelectorAll(".noted-tooltip-note")].map(note => note.textContent)).toEqual(["Compare with Lyon", "Ask the council"]);
        expect(tip.textContent).toContain("+1 more");
        expect(box.getAttribute("aria-describedby")).toBe(tip.id);
        act(() => { fireEvent.pointerOut(box, { relatedTarget: document.body }); });
        expect(screen.queryByRole("tooltip")).toBeNull();

        // Focused, too; Escape puts it away.
        act(() => { fireEvent.focusIn(box); });
        expect(screen.getByRole("tooltip")).toBeTruthy();
        act(() => { fireEvent.keyDown(box, { key: "Escape" }); });
        expect(screen.queryByRole("tooltip")).toBeNull();

        // With the Notepad open: the field pointed at marks its notes and links there ...
        act(() => { NotepadService.open(); });
        act(() => { fireEvent.pointerOver(box); });
        expect(document.querySelectorAll(".notepad-note.is-noted-hot")).toHaveLength(3);
        expect(document.querySelectorAll(".notepad-chip.is-noted-hot")).toHaveLength(3);
        act(() => { fireEvent.pointerOut(box, { relatedTarget: document.body }); });
        expect(document.querySelectorAll(".notepad-panel .is-noted-hot")).toHaveLength(0);

        // ... and a note pointed at marks the field.
        const note = document.querySelector<HTMLElement>(".notepad-note[data-note-id]")!;
        act(() => { fireEvent.mouseEnter(note); });
        expect(box.classList.contains("is-noted-hot")).toBe(true);
        act(() => { fireEvent.mouseLeave(note); });
        expect(box.classList.contains("is-noted-hot")).toBe(false);
    });

    it("makes a link of what a picked element holds", () => {
        const holder = document.createElement("div");
        holder.dataset.fieldKey = "1.3:organization/legal-form";
        document.body.append(holder);
        expect(linkFor(holder, "org-1")).toMatchObject({ kind: "field", systemNumber: 1, sectionNumber: 3, key: "1.3:organization/legal-form" });
        holder.remove();
    });

});

describe("a dated note", () => {

    it("shows when it was recorded, automatically, and its Date tick places it on a day of the Calendar", () => {
        const now = new Date(2027, 2, 12, 14, 5);
        const organization = OrganizationService.create("Lumen");
        OrganizationService.setSelected(organization.id);
        const id = NotepadService.addNote(organization.id);
        // (The record is the note's own creation moment.)
        const stored = NotepadService.notes()[0];
        expect(stored.id).toBe(id);
        render(<MemoryRouter><NotepadPanel /></MemoryRouter>);
        act(() => { NotepadService.open(); });
        expect(screen.getByText(/^Recorded /).textContent).toBe("Recorded " + noteMomentText(stored.createdAt));

        act(() => { NotepadService.setText(id, "Call the landlord"); });
        expect(NotepadService.notes()[0].date).toBeUndefined();
        act(() => { fireEvent.click(screen.getByRole("checkbox", { name: "Date" })); });
        // (Ticked: today, and the label is a day to pick.)
        expect(NotepadService.notes()[0].date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
        expect(screen.getByRole("textbox", { name: "Note date" })).toBeTruthy();
        act(() => { fireEvent.click(screen.getByRole("checkbox", { name: "Date" })); });
        expect(NotepadService.notes()[0].date).toBeUndefined();
        void now;
    });

    it("has a name on its title line, an optional Time once it has a day, and keeps its name, day and time after a reload (owner, 2026-12-07 11:26 UTC+2)", () => {
        const organization = OrganizationService.create("Lumen");
        OrganizationService.setSelected(organization.id);
        const id = NotepadService.addNote(organization.id);
        render(<MemoryRouter><NotepadPanel /></MemoryRouter>);
        act(() => { NotepadService.open(); });
        act(() => { fireEvent.change(screen.getByRole("textbox", { name: "Note name" }), { target: { value: "Call the printer" } }); });
        expect(NotepadService.notes()[0].name).toBe("Call the printer");
        // (No day, no Time; a day, then the Time's tick opens its cell.)
        expect(screen.queryByRole("checkbox", { name: "Time" })).toBeNull();
        act(() => { fireEvent.click(screen.getByRole("checkbox", { name: "Date" })); });
        act(() => { fireEvent.click(screen.getByRole("checkbox", { name: "Time" })); });
        act(() => { fireEvent.change(screen.getByLabelText("Note time"), { target: { value: "10:30" } }); });
        expect(NotepadService.notes()[0].time).toBe("10:30");
        // (Read again from the store, as after a reload: nothing is lost.)
        NotepadService.use(LocalNotepadStore);
        const again = NotepadService.notes().find(note => note.id === id)!;
        expect([again.name, again.time, again.date !== undefined]).toEqual(["Call the printer", "10:30", true]);
        // (Off its day, off its time.)
        act(() => { NotepadService.setDate(id, ""); });
        expect(NotepadService.notes()[0].time).toBeUndefined();
    });

    it("writes a moment as the app writes dates and the hour", () => {
        expect(noteMomentText(new Date(2027, 2, 12, 14, 5)).endsWith(" 14:05")).toBe(true);
    });

});

describe("notes by Organisation", () => {

    it("belong to the Organisation they were written in; the open one's first, directly, with no heading (its name is the header's), the others folded with their counts, General last", () => {
        const lumen = OrganizationService.create("Lumen");
        const quill = OrganizationService.create("Quillfield");
        OrganizationService.setSelected(lumen.id);
        NotepadService.setText(NotepadService.addNote(quill.id), "About Quillfield");
        NotepadService.setText(NotepadService.addNote(""), "A general thought");
        NotepadService.setText(NotepadService.addNote(lumen.id), "About Lumen");

        render(<MemoryRouter><NotepadPanel /></MemoryRouter>);
        act(() => { NotepadService.open(); });

        const heads = screen.getAllByRole("button", { name: /(Minimise|Maximise) (Lumen|Quillfield|General)/ });
        expect(heads.map(head => head.closest(".fold-head")?.querySelector(".fold-head-name")?.textContent! + head.closest(".fold-head")?.querySelector(".fold-head-count")?.textContent)).toEqual(["Quillfield1", "General1"]);
        expect(heads.map(head => head.getAttribute("aria-expanded"))).toEqual(["false", "false"]);
        expect((screen.getAllByRole("textbox", { name: "Note" }) as HTMLTextAreaElement[]).map(box => box.value)).toEqual(["About Lumen"]);

        // Only a note of the open Organization can pick a field on its pages.
        act(() => { fireEvent.click(heads[0]); });
        expect(screen.getAllByRole("button", { name: "Link a field" })).toHaveLength(1);
    });

    it("reads an older note as belonging to its first link's Organisation", () => {
        localStorage.setItem(notepadStorageKey(DEFAULT_PROFILE), JSON.stringify({ version: 1, notes: [
            { id: "n1", text: "Old", createdAt: 1, links: [{ id: "l1", organizationId: "org-9", kind: "system", systemNumber: 1, label: "Identity System", place: "" }] },
            { id: "n2", text: "Older", createdAt: 0, links: [] }
        ] }));
        NotepadService.use(LocalNotepadStore);
        expect(NotepadService.notes().map(note => note.organizationId)).toEqual(["org-9", ""]);
    });

});

describe("a field in your notes, pointed at", () => {

    it("draws its stroke inside the box, and outside it (the glow kept) while hovered, focused or its note is hovered", () => {
        const css = stylesheet("notepad.css");
        expect(css).toContain("outline: 4px solid var(--line-noted); outline-offset: -4px;");
        // (1px over the box's edge, so no hairline opens between the stroke and the border: owner, 2026-11-10, "There is still a double frame!")
        expect(css).toMatch(/\.is-noted\.is-noted\.is-noted:is\(:hover, :focus, :focus-visible, :focus-within, \.is-noted-hot\) \{[^}]*outline-offset: -1px; \}/);
        expect(css).toContain(".is-noted.is-noted.is-noted:is(:hover, .is-noted-hot):not(:focus, :focus-within):not(:disabled) { box-shadow: 0 0 16px 4px var(--glow-noted); }");
    });

});

describe("what can be clicked in the Notepad", () => {

    it("gives a note and a chip a field's hover, \"Link a field\" the app's one underline, a chip's × the app's one ×, and a note the app's one ×", () => {
        const css = stylesheet("notepad.css");
        expect(css).toContain(".notepad-note:hover, .notepad-chip:not(.notepad-chip-gone):hover { box-shadow: 0 0 0 4px color-mix(in srgb, var(--glow-color) 18%, transparent); }");
        // (The underline is the app's one underline, 1px everywhere, cell-focus.css.)
        expect(css).not.toContain("text-decoration-thickness");
        // (A chip's × is the app's one ×, RemoveButton: no look of its own here.)
        expect(css).not.toContain(".notepad-chip-remove");
        expect(css).not.toContain(".notepad-chip:is(:hover, :focus-within) > .notepad-chip-remove");
        expect(css).not.toMatch(/.notepad-note-remove[,:{ ]/);
        expect(stylesheet("remove-button.css")).toContain(".strategy-box-remove{ width:var(--size-box-button); height:var(--size-box-button);");
    });

});

describe("the Notepad panel", () => {

    it("slides in over the page (no reduced-motion slide), from the header to the foot of the window, with a shadow off its left edge", () => {
        const css = stylesheet("notepad.css");
        expect(css).toContain("position: fixed; top: var(--app-header-height, 64px); bottom: 0; right: 0; z-index: 29;");
        expect(css).toContain("box-shadow: -8px 0 16px -8px var(--shadow-ink-18); /* It slides in from the right, briefly -- not at all under reduced motion. */ animation: notepad-slide-in 0.2s ease-out;");
        expect(css).toContain("@media (prefers-reduced-motion: reduce) { .notepad-panel { animation: none; } }");
        // Over the page: it never narrows it.
        expect(css).not.toContain("notepad-docked");
        expect(stylesheet("global.css")).toContain("--view-width: 100vw;");
    });

    it("steps aside while picking on a phone held upright, where it covers the page (Design 2, \"Linking\"); a wider window keeps it", () => {
        const css = stylesheet("notepad.css");
        expect(css).toContain("@media (max-width: 600px) { html.notepad-picking .notepad-panel { visibility: hidden; } }");
        expect(css.match(/notepad-picking \.notepad-panel/g)).toHaveLength(1);
    });

    it("stays open when the page is clicked (fields are linked by clicking them)", () => {
        const organization = OrganizationService.create("Lumen");
        OrganizationService.setSelected(organization.id);
        render(<MemoryRouter><ToolsMenu organizationOpen focusable={false} /><NotepadPanel /><p>Page</p></MemoryRouter>);
        pressNotes();
        act(() => { fireEvent.mouseDown(screen.getByText("Page")); fireEvent.click(screen.getByText("Page")); });
        expect(screen.getByRole("complementary", { name: "Notes" })).toBeTruthy();
        act(() => { fireEvent.click(screen.getByRole("button", { name: "Close notes" })); });
        expect(screen.queryByRole("complementary", { name: "Notes" })).toBeNull();
    });

    it("holds the person's own notes, not the card notes (owner, 2026-11-09: the Card Notes are the Workbook page's)", () => {
        const organization = OrganizationService.create("Lumen");
        OrganizationService.setSelected(organization.id);
        render(<MemoryRouter><ToolsMenu organizationOpen focusable={false} /><NotepadPanel /></MemoryRouter>);
        pressNotes();
        const panel = screen.getByRole("complementary", { name: "Notes" });
        expect(panel.querySelector("[role=tablist]")).toBeNull();
        expect(panel.querySelector(".notepad-card-note")).toBeNull();
        expect(screen.getByRole("button", { name: "+ Add note" })).toBeTruthy();
        // Notes in the Menu opens and closes it.
        pressNotes();
        expect(screen.queryByRole("complementary", { name: "Notes" })).toBeNull();
    });

});

describe("an empty note (owner, 2026-11-09: \"empty notes should be removed\")", () => {

    it("goes when it is left, when the panel closes and when the notes are read; a note with text, a link or a date stays", () => {
        OrganizationService.setSelected(OrganizationService.create("Lumen").id);
        render(<MemoryRouter><NotepadPanel /></MemoryRouter>);
        act(() => { NotepadService.open(); });
        act(() => { fireEvent.click(screen.getByRole("button", { name: /Add note/ })); });
        // (Its name is focused first; its Notes are the cards' optional Notes, ticked to type (owner, 2026-12-09, item 3).)
        const box = document.querySelector<HTMLElement>(".notepad-note .card-name-input")!;
        // (While it is being written it stays.)
        expect(NotepadService.count()).toBe(1);
        act(() => { fireEvent.blur(box, { relatedTarget: document.body }); });
        expect(NotepadService.count()).toBe(0);

        const written = NotepadService.addNote("");
        NotepadService.setText(written, "Kept");
        const dated = NotepadService.addNote("");
        NotepadService.setDate(dated, "2026-11-20");
        NotepadService.addNote("");
        act(() => { NotepadService.close(); });
        expect(NotepadService.notes().map(note => note.id).sort()).toEqual([written, dated].sort());

        // Saved empty notes are taken away when the notes are read again.
        localStorage.setItem(notepadStorageKey(DEFAULT_PROFILE), JSON.stringify({ version: 1, notes: [
            { id: "n1", organizationId: "", text: "", links: [], createdAt: 1 },
            { id: "n2", organizationId: "", text: "A thought", links: [], createdAt: 2 }
        ] }));
        NotepadService.use(LocalNotepadStore);
        expect(NotepadService.notes().map(note => note.id)).toEqual(["n2"]);
    });

});

describe("the Workbook's Card Notes funnel (owner, 2026-12-12: \"Add an All tick box\")", () => {

    it("is headed by All, ticked at first; a page ticked shows that page alone; All brings every page back", () => {
        const organization = OrganizationService.create("Lumen");
        OrganizationService.setSelected(organization.id);
        const note = (cardId: string, page: string, text: string) => ({ cardId, name: cardId, page, text, systemNumber: 1, sectionNumber: 3 });
        const spy = vi.spyOn(CardNotesService, "collect").mockReturnValue([note("Entity", "1.3 Legal Entity", "Filed in May"), note("Style", "2.2 Style", "Warm tones")] as never);
        render(<MemoryRouter><WorkbookCardNotes /></MemoryRouter>);
        act(() => { fireEvent.click(screen.getByRole("button", { name: "Choose the pages whose card notes show" })); });
        const tick = (name: string) => screen.getByRole("checkbox", { name }) as HTMLInputElement;
        expect(tick("All").checked).toBe(true);
        expect(screen.getByText("Filed in May")).toBeTruthy();
        expect(screen.getByText("Warm tones")).toBeTruthy();
        act(() => { fireEvent.click(tick("2.2 Style")); });
        expect(tick("All").checked).toBe(false);
        expect(screen.queryByText("Filed in May")).toBeNull();
        expect(screen.getByText("Warm tones")).toBeTruthy();
        act(() => { fireEvent.click(tick("All")); });
        expect(tick("All").checked).toBe(true);
        expect(screen.getByText("Filed in May")).toBeTruthy();
        spy.mockRestore();
    });

});
