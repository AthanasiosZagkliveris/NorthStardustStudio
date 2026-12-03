import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";

/*
    Every stylesheet, the Inter weights first, in one fixed order (see
    styles/stylesheets.ts), before anything else is imported.
*/
import "./styles/stylesheets";

import App, { loadPageFor } from "./App";
import { installTextLinkMarquee } from "./components/interview/fields/textLinks.ts";
import { installFocusClearOfStickyTitle } from "./components/interview/stickyFocus.ts";
import { installConfirmationFocus } from "./components/shell/confirmationFocus.ts";
import { ErrorBoundary } from "./components/shell/ErrorBoundary";
import { ThemeService } from "./services/ThemeService";
import { AppInstallService } from "./services/AppInstallService";
import { BetaQuestionnaireService } from "./services/BetaQuestionnaireService";
import { IndexedDbStorage } from "./services/IndexedDbStorage";
import { keepOrganizationsIn } from "./services/OrganizationService";

// The theme is already on <html> (public/theme-init.js, loaded by index.html); from here Auto also
// follows the system's setting while the app is open.
ThemeService.start();
AppInstallService.start();
// (Beta answers waiting to be sent go now, and whenever the device is back online.)
BetaQuestionnaireService.start();
installTextLinkMarquee();
installFocusClearOfStickyTitle();
installConfirmationFocus();

// THE ORGANIZATIONS live in IndexedDB (IndexedDbStorage.ts): opened, read into memory and, the first time, moved in from
// localStorage, before the app draws, so every read after it sees them. Where IndexedDB cannot open, the app stays on localStorage.
// The opening address's page loads at the same time (App.tsx, loadPageFor), so it draws at once.
async function start() {
    const opening = loadPageFor(window.location.pathname).catch(() => undefined);
    try {
        keepOrganizationsIn(await IndexedDbStorage.open());
        void IndexedDbStorage.keep();
    } catch (error) {
        console.error("The Organizations stay in localStorage: IndexedDB did not open.", error);
    }
    await opening;
    ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
        <React.StrictMode>
            <ErrorBoundary>
                <BrowserRouter>
                    <App />
                </BrowserRouter>
            </ErrorBoundary>
        </React.StrictMode>
    );
}

void start();