// (Types for keep-previous-release.mjs, read by its test in src/components/shell/staleChunk.test.tsx.)
import type { Plugin } from "vite";

export function assetsListedIn(serviceWorker: string): string[];

export default function keepPreviousRelease(options?: {
    env?: Record<string, string | undefined>;
    fetchFile?: typeof fetch;
    log?: (line: string) => void;
}): Plugin;
