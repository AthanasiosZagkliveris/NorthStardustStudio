/**
 * A PAGE'S TEXT, for the figures refresh (Research 25 s5.8; the refresh proposal R2 and R3): the words a person reads on an official page, one line per
 * paragraph, list item or table row, with the markup, scripts and styles left out. A PDF is read with `pdftotext` (poppler); a spreadsheet or any other kind
 * gives no text, so its rows stay with a person.
 */
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const ENTITIES = { nbsp: " ", amp: "&", lt: "<", gt: ">", quot: "\"", apos: "'", pound: "£", euro: "€", rsquo: "’", lsquo: "‘", ldquo: "“", rdquo: "”", ndash: "–", mdash: "—", frac12: "½", hellip: "…" };

/** The text of an HTML page. */
export function htmlText(html) {
    return html
        .replace(/<(script|style|noscript|svg|template)[\s\S]*?<\/\1>/gi, " ")
        .replace(/<!--[\s\S]*?-->/g, " ")
        .replace(/<(br|p|div|li|tr|h[1-6]|dt|dd|caption|section|article|header|footer|table|ul|ol)\b[^>]*>/gi, "\n")
        .replace(/<\/(td|th)>/gi, " | ")
        .replace(/<[^>]+>/g, " ")
        .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
        .replace(/&#(\d+);/g, (_, decimal) => String.fromCodePoint(Number(decimal)))
        .replace(/&([a-z]+);/gi, (whole, name) => ENTITIES[name.toLowerCase()] ?? whole)
        .split("\n")
        .map(line => line.replace(/\s+/g, " ").replace(/(\s*\|\s*)+$/, "").trim())
        .filter(line => line.length > 0)
        .join("\n");
}

/** The text of a PDF, or null where `pdftotext` is not installed. */
export function pdfText(bytes) {
    const folder = mkdtempSync(join(tmpdir(), "figures-"));
    try {
        writeFileSync(join(folder, "page.pdf"), bytes);
        execFileSync("pdftotext", ["-layout", join(folder, "page.pdf"), join(folder, "page.txt")], { stdio: "ignore" });
        return execFileSync("cat", [join(folder, "page.txt")], { encoding: "utf8" }).split("\n").map(line => line.replace(/\s+/g, " ").trim()).filter(Boolean).join("\n");
    } catch {
        return null;
    } finally {
        rmSync(folder, { recursive: true, force: true });
    }
}

/** A page's text from its bytes: HTML, PDF or plain text; null for any other kind. */
export function textOf(bytes, contentType = "") {
    const start = bytes.subarray(0, 5).toString("latin1");
    if (start === "%PDF-" || /pdf/i.test(contentType)) {
        return pdfText(bytes);
    }
    if (/spreadsheet|excel|zip|octet-stream/i.test(contentType) || start.startsWith("PK")) {
        return null;
    }
    const text = bytes.toString("utf8");
    return /<html|<!doctype|<body/i.test(text.slice(0, 2000)) ? htmlText(text) : text.split("\n").map(line => line.replace(/\s+/g, " ").trim()).filter(Boolean).join("\n");
}

/** The page's fingerprint: the first 16 hex digits of the SHA-256 of its text, so any change in the words gives another. */
export function fingerprintOf(text) {
    return createHash("sha256").update(text).digest("hex").slice(0, 16);
}
