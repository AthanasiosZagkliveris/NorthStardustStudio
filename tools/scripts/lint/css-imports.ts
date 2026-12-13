/**
 * A sheet that is only a list of imports (src/styles/conversation.css, section-tiles.css: one file per topic in a folder
 * of the same name), read as the single text it was: each `@import "./folder/file.css";` is replaced by the text of that
 * file, in place, so a tool or a test that looks for a rule finds it where it always was. `read` gives the text of a path
 * relative to src/styles.
 */
export function expandImports(text: string, read: (path: string) => string): string {
    return text.replace(/@import\s+"\.\/([^"]+)"(?:\s+layer\(\w+\))?;[^\n]*\n?/g, (_match, path: string) => expandImports(read(path).replace(/\r\n/g, "\n"), read));
}

/**
 * A sheet of src/styles read as expandImports reads it, except app.css: the list of every sheet, in their one order (Research 20,
 * step 3), is read as itself, since each sheet it brings in is read on its own.
 */
export function readSheet(name: string, read: (path: string) => string): string {
    const text = read(name).replace(/\r\n/g, "\n");
    return name === "app.css" ? text : expandImports(text, read);
}

/**
 * The folders of src/styles that hold sheets by part (2026-12-13, owner: "Review whatever could be rearranged, so to be easier for anyone to
 * opening the app's folder to locate the information"): the controls, the cards, the app's shell (header, rails, side panels) and the pages.
 * A sheet keeps its own name wherever it stands, so a tool or a test names it as "bullet-rail.css"; `inStyles` finds its path.
 */
export const SHEET_FOLDERS = ["controls", "cards", "shell", "pages"];

/** The path in src/styles of a sheet named by its own name ("bullet-rail.css" -> "shell/bullet-rail.css"); a path with a folder is left as it is. */
export function inStyles(name: string, exists: (path: string) => boolean): string {
    if (name.includes("/") || exists(name)) {
        return name;
    }
    return SHEET_FOLDERS.map(folder => folder + "/" + name).find(exists) ?? name;
}

/** Every sheet of src/styles at its top or in a part's folder (not the files an index sheet brings in), as [name, path in src/styles]. */
export function topSheets(list: (folder: string) => string[]): Array<[string, string]> {
    return ["", ...SHEET_FOLDERS].flatMap(folder => list(folder).filter(name => name.endsWith(".css")).map(name => [name, folder ? folder + "/" + name : name] as [string, string]))
        .sort(([a], [b]) => a.localeCompare(b));
}
