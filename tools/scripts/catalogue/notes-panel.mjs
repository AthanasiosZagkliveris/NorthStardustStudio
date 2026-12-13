/**
 * THE NOTES PANEL, OPENED AS A READER OPENS IT (docs/08-design/02-layout-rules.md, section 6, "The Menu"; owner, 2026-11-21: Notes lives in the Menu): the header's
 * Menu, then its "Notes" row (MenuOption, aria-label "Notes, N notes"). The walks looked for a header button named "Notes", gone since the Menu took it, so
 * their Notes step timed out and the Notes panel was missing from Interface 1 and 5 (nightly check, 2026-12-11).
 */
export async function openNotesPanel(page) {
    const panel = page.locator("aside.notepad-panel");
    if (await panel.count()) {
        return;
    }
    await page.locator("button.header-tool[aria-label=\"Menu\"]").first().evaluate(node => node.click());
    await page.getByRole("menuitem", { name: /^Notes/ }).first().evaluate(node => node.click());
    await panel.first().waitFor({ state: "attached" });
}
