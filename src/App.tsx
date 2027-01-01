import { USAGE_COUNTS_ON } from "./services/UsageCountService";
import { createElement, lazy, Suspense, useState, type ComponentProps, type ComponentType } from "react";
import { Routes, Route } from "react-router-dom";
import TitleTooltips from "./components/controls/TitleTooltips";
import ScrollbarGrab from "./components/controls/ScrollbarGrab";
import PointerStill from "./components/controls/PointerStill";
import { BETA_QUESTIONNAIRE_ON, EDITION } from "./data/edition";

// Loaded lazily, one chunk per page, instead of all four being
// bundled and evaluated together up front. This matters most for
// Conversation -- importing it also runs FrameworkRegistry's
// module-level setup, which eagerly reads the raw Markdown for
// every one of the 24 Systems (~470KB of text) into memory. Before
// this change that happened at app startup even for someone who
// only ever looks at the Landing page; now it only happens once
// the user actually opens an interview.
const Landing = page(() => import("./pages/Landing"));
const SystemSelection = page(() => import("./pages/SystemSelection"));
const Conversation = page(() => import("./pages/Conversation"));
const CapabilityGenerator = page(() => import("./pages/CapabilityGenerator"));
const GlobalSettings = page(() => import("./pages/GlobalSettings"));
const Workbook = page(() => import("./pages/Workbook"));
// (The Glossary's, the Review's and the Business Documents' old addresses open the Workbook on their tab.)
const WorkbookRedirect = page(() => import("./pages/Workbook").then(module => ({ default: module.WorkbookRedirect })));

/*
    THE OPENING PAGE IS LOADED BEFORE THE FIRST DRAW (2026-12-03). React waits at least 300ms before it shows a page that was
    still loading when it first drew (its Suspense "fallback throttle"), and about four times that on a slow phone, so the app
    stood blank that long at every start. main.tsx loads the opening address's page together with the Organizations, before
    the first draw (`loadPageFor`), so that page draws at once; every other page still loads the first time it is opened. Each
    place keeps the form it first drew with, so a page is never drawn afresh when its chunk arrives.
*/
function page<C extends ComponentType<any>>(load: () => Promise<{ default: C }>) {
    let loaded: C | null = null;
    let loading: Promise<unknown> | null = null;
    const preload = () => (loading ??= load().then(module => { loaded = module.default; }));
    const Lazy = lazy(load) as unknown as C;
    function Page(props: ComponentProps<C>) {
        const [Drawn] = useState(() => loaded ?? Lazy);
        return createElement(Drawn, props);
    }
    return Object.assign(Page, { preload });
}

/** Loads the page that `pathname` opens on (main.tsx, before the first draw); an address without a page resolves at once. */
export function loadPageFor(pathname: string): Promise<unknown> {
    const pages: Record<string, { preload: () => Promise<unknown> }> = {
        "/": Landing, "/assistant": SystemSelection, "/introduction": Conversation, "/conversation": Conversation,
        "/documents": WorkbookRedirect, "/review": WorkbookRedirect, "/glossary": WorkbookRedirect,
        "/settings": GlobalSettings, "/workbook": Workbook, "/generator": CapabilityGenerator,
    };
    return pages[pathname]?.preload() ?? Promise.resolve();
}

// The asset library's gallery: development only (`npm run dev`), absent from the built app.
// dev-only:start (`npm run export:app` leaves everything between the two markers out of the exported app)
/* THE FIRST VISIT AND THE BETA QUESTIONNAIRE (Interface 11; Research 8): only the web and store version has them, loaded after the first draw. */
const FirstVisitTour = EDITION === "foundation" ? lazy(() => import("./components/shell/FirstVisitTour")) : null;
const BetaPopups = BETA_QUESTIONNAIRE_ON ? lazy(() => import("./components/shell/BetaPopups")) : null;
/* THE USAGE COUNTS' STEPS (Research 28, s3): first own Organisation, each System completed; only once the counts are on. */
const UsageSteps = USAGE_COUNTS_ON ? lazy(() => import("./components/shell/UsageSteps")) : null;

const Library = import.meta.env.DEV ? lazy(() => import("./pages/Library")) : null;
const Inventory = import.meta.env.DEV ? lazy(() => import("./pages/Inventory")) : null;
const Looks = import.meta.env.DEV ? lazy(() => import("./pages/Looks")) : null;
// dev-only:end

export default function App() {

    return (

        <Suspense fallback={null}>

            <TitleTooltips />

            <ScrollbarGrab />

            <PointerStill />

            {FirstVisitTour && <FirstVisitTour />}

            {BetaPopups && <BetaPopups />}

            {UsageSteps && <UsageSteps />}

            <Routes>

                <Route
                    path="/"
                    element={<Landing />}
                />

                <Route
                    path="/assistant"
                    element={<SystemSelection />}
                />

                <Route
                    path="/introduction"
                    element={<Conversation />}
                />

                <Route
                    path="/conversation"
                    element={<Conversation />}
                />

                <Route
                    path="/documents"
                    element={<WorkbookRedirect tab="documents" />}
                />

                <Route
                    path="/review"
                    element={<WorkbookRedirect tab="review" />}
                />

                <Route
                    path="/settings"
                    element={<GlobalSettings />}
                />

                <Route
                    path="/glossary"
                    element={<WorkbookRedirect tab="glossary" />}
                />

                <Route
                    path="/workbook"
                    element={<Workbook />}
                />

                <Route
                    path="/generator"
                    element={<CapabilityGenerator />}
                />

                {/* dev-only:start */}

                {Library && <Route path="/library" element={<Library />} />}

                {Inventory && <Route path="/library/inventory" element={<Inventory />} />}

                {Looks && <Route path="/library/looks" element={<Looks />} />}

                {/* dev-only:end */}

            </Routes>

        </Suspense>

    );

}
