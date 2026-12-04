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
