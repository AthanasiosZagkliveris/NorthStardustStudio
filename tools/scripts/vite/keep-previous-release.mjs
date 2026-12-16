/*
    THE PREVIOUS RELEASE'S FILES STAY ONLINE ONE RELEASE LONGER (docs/04-foundation/01-current-design.md, Error screen; owner's report 2026-12-16:
    "Failed to fetch dynamically imported module" on the installed app after a day of releases). A page opened before a release asks for its
    lazily loaded parts (the tour, the Calendar, Search ...) by their old file names. Cloudflare Pages replaces every file at each release, so those
    names are gone and the part fails. This plugin, in the Cloudflare Pages build of main only, downloads the live release's own built files
    (listed in its service worker, /sw.js) into dist/assets beside the new ones, so an older page still finds its parts. Only the live release's
    list is read, so the files of one release back are kept, never more. They are copied after the service worker is written, so they are not
    in the new release's offline files. Any failure (no network, an odd file) leaves the build as it is: the page's own reload (staleChunk.ts)
    still covers it.
*/

import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

/** The live app the files are read from. */
const LIVE = "https://app.northstardust.studio";

/** The longest the whole download may take before the build carries on without the rest. */
const TIME_LIMIT_MS = 60_000;

/** The built files a service worker lists ("assets/Name-hash.js"). */
export function assetsListedIn(serviceWorker) {
    const found = new Set();
    for (const match of serviceWorker.matchAll(/["'](assets\/[\w.\-]+\.(?:js|css|woff2|svg|png|json))["']/g)) {
        found.add(match[1]);
    }
    return [...found];
}

export default function keepPreviousRelease({ env = process.env, fetchFile = fetch, log = console.log } = {}) {
    let outDir = "dist";
    return {
        name: "keep-previous-release",
        apply: "build",
        configResolved(config) {
            outDir = resolve(config.root, config.build.outDir);
        },
        // (After the service worker is written: vite-plugin-pwa writes it in its own closeBundle, earlier in the list.)
        closeBundle: {
            sequential: true,
            order: "post",
            async handler() {
                if (env.CF_PAGES !== "1" || env.CF_PAGES_BRANCH !== "main") {
                    return;
                }
                const deadline = Date.now() + TIME_LIMIT_MS;
                let kept = 0;
                try {
                    const answer = await fetchFile(LIVE + "/sw.js");
                    if (!answer.ok) {
                        return;
                    }
                    for (const asset of assetsListedIn(await answer.text())) {
                        const target = join(outDir, asset);
                        if (existsSync(target)) {
                            continue;
                        }
                        if (Date.now() > deadline) {
                            break;
                        }
                        const file = await fetchFile(LIVE + "/" + asset);
                        // (A missing file comes back as the app's page, text/html: not a part, so it is not kept.)
                        if (!file.ok || (file.headers.get("content-type") ?? "").includes("text/html")) {
                            continue;
                        }
                        mkdirSync(dirname(target), { recursive: true });
                        writeFileSync(target, Buffer.from(await file.arrayBuffer()));
                        kept++;
                    }
                } catch (error) {
                    log(`keep-previous-release: the live release's files were not read (${error?.message ?? error}); the build carries on.`);
                }
                log(`keep-previous-release: ${kept} file(s) of the live release kept beside the new one.`);
            },
        },
    };
}
