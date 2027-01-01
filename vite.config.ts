import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
import hoverOnlyWithMouse from "./tools/scripts/vite/hover-only-with-mouse.mjs";
import expandSubjectIs from "./tools/scripts/vite/expand-subject-is.mjs";

/** The industry code lists (src/data/classifications, one chunk each once built), read only when a founder picks an activity. */
const INDUSTRY_CODE_LISTS = "**/assets/{uk-sic-2007,ie-nace-rev2,us-naics-2022,ca-naics-2022,au-anzsic-2006,nz-bic-2022,isic-rev4}-*.js";
const INDUSTRY_CODE_LIST_URL = /\/assets\/(uk-sic-2007|ie-nace-rev2|us-naics-2022|ca-naics-2022|au-anzsic-2006|nz-bic-2022|isic-rev4)-[\w-]+\.js$/;

// @ts-expect-error process is a nodejs global
const host = process.env.TAURI_DEV_HOST;

// THE INSTALLABLE WEB APP (docs/13-proposals/apps-on-every-system.md, G3; Research 9, 3.1): the web manifest Chrome's install needs, and a
// service worker that keeps the built files for use offline and waits for the founder's Reload before a new version takes over
// (registered in main.tsx, announced on the Organisations screen). Off inside the Tauri build, which ships its files itself
// (the Tauri CLI sets TAURI_ENV_PLATFORM), and in `npm run dev`, which keeps hot reload.
// @ts-expect-error process is a nodejs global
const insideTauri = Boolean(process.env.TAURI_ENV_PLATFORM);

// https://vite.dev/config/
export default defineConfig(async () => ({
  // The build's commit, which the usage counts name as the app's version (UsageCountService.ts; Cloudflare Pages sets CF_PAGES_COMMIT_SHA).
  // @ts-expect-error process is a nodejs global
  define: { __APP_BUILD__: JSON.stringify(String(process.env.CF_PAGES_COMMIT_SHA ?? "dev").slice(0, 7)) },
  plugins: [
    react(),
    VitePWA({
      disable: insideTauri,
      registerType: "prompt",
      injectRegister: false,
      includeAssets: ["tiles-icon.svg", "tiles-icon-32.png", "tiles-icon-180.png", "theme-init.js"],
      manifest: {
        id: "/",
        name: "Tiles (by North Stardust)",
        short_name: "Tiles",
        start_url: "/",
        scope: "/",
        display: "standalone",
        background_color: "#0f172a",
        theme_color: "#0f172a",
        icons: [
          { src: "/tiles-icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "/tiles-icon-512.png", sizes: "512x512", type: "image/png" },
          { src: "/tiles-icon.svg", sizes: "any", type: "image/svg+xml" },
          // (Android's launcher cuts every icon to its own shape: the logo 48dp of the 108dp canvas, the smallest Android advises (developer.android.com, Adaptive icons: 48 to 66dp), on its navy; owner, 2026-11-27 15:45 UTC+2: "The Tiles icon needs adjustment".)
          { src: "/tiles-icon-maskable-192.png", sizes: "192x192", type: "image/png", purpose: "maskable" },
          { src: "/tiles-icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
      workbox: {
        // (The fonts as woff2 only: each font file also comes as an older .woff copy, named in the stylesheet after the woff2 as a fallback, which only a
        // browser with no woff2 would fetch -- none that runs a service worker. Kept out of the files kept for offline use: 544 KB less to download
        // at install, nothing drawn changes; Research 12, s4.)
        globPatterns: ["**/*.{js,css,html,svg,png,woff2,json}"],
        // (The seven industry code lists, 1.1 MB, are only read when a founder picks the Organisation's activity, and only their own country's
        // list: kept out of the install and stored the first time one is read, so it still works offline after that; Research 12, s4.)
        globIgnores: [INDUSTRY_CODE_LISTS],
        runtimeCaching: [{ urlPattern: INDUSTRY_CODE_LIST_URL, handler: "CacheFirst", options: { cacheName: "industry-code-lists", expiration: { maxEntries: 14 } } }],
        maximumFileSizeToCacheInBytes: 8 * 1024 * 1024,
        // (The receivers and the usage counts' report (functions/api) always go to Cloudflare: an opened /api/report is never answered with the app's page.)
        navigateFallbackDenylist: [/^\/api\//],
      },
    }),
  ],

  // Every :hover selector only where the input can hover (tools/scripts/vite/hover-only-with-mouse.mjs): a tapped control keeps no hover look on a touch screen.
  css: {
    postcss: {
      // (And a rule whose element is named by a bare :is() written as the list it stands for, so the browser files it by its class: tools/scripts/vite/expand-subject-is.mjs.)
      plugins: [hoverOnlyWithMouse(), expandSubjectIs()],
    },
  },

  // Vite options tailored for Tauri development and only applied in `tauri dev` or `tauri build`
  //
  // 1. prevent Vite from obscuring rust errors
  clearScreen: false,
  // 2. tauri expects a fixed port, fail if that port is not available
  server: {
    port: 1420,
    strictPort: true,
    host: host || false,
    hmr: host
      ? {
          protocol: "ws",
          host,
          port: 1421,
        }
      : undefined,
    watch: {
      // 3. tell Vite to ignore watching `src-tauri`
      // (and .claude: a worktree there has its own index.html and tsconfig, which Vite would watch, and removing it clears the dependency cache of the running server)
      ignored: ["**/src-tauri/**", "**/.claude/**"],
    },
  },
}));
