import AddButton from "../controls/AddButton.tsx";
import { Component, ErrorInfo, ReactNode } from "react";

import { isStalePartError, reloadForStalePart, staleReloadUnderWay } from "./staleChunk.ts";

interface ErrorBoundaryProps {
    children: ReactNode;
}

interface ErrorBoundaryState {
    error: Error | null;
    /** A part from an older release: the page is reloading itself (staleChunk.ts), so nothing is drawn meanwhile. */
    reloading?: boolean;
}

/**
 * Catches unexpected rendering errors anywhere below it
 * in the tree.
 *
 * Without this, an uncaught error during render (for
 * example, a Section missing an Answer Definition)
 * causes React to unmount the entire application,
 * leaving a blank white page with no indication of
 * what happened. This boundary shows a recoverable
 * message instead, and offers a way to clear any
 * corrupted saved Interview data.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {

    constructor(props: ErrorBoundaryProps) {
        super(props);
        this.state = { error: null };
    }

    static getDerivedStateFromError(error: Error): ErrorBoundaryState {
        // (The page is already reloading for a part from an older release: this error is part of it, and nothing is drawn meanwhile.)
        return { error, reloading: staleReloadUnderWay() };
    }

    componentDidCatch(error: Error, info: ErrorInfo): void {
        // (A part of the app from an older release, after a new one went live: the page reloads itself once, as the new release, instead of the error screen.)
        if (staleReloadUnderWay() || (isStalePartError(error) && reloadForStalePart(error))) {
            this.setState({ reloading: true });
            return;
        }
        console.error("North Stardust Studio crashed while rendering.", error, info);
    }

    private handleReload = (): void => {
        window.location.href = "/";
    };

    private handleClearAndReload = (): void => {
        try {
            // The app never actually stores anything under a single
            // "northstardust-interview" key -- every real key is
            // prefixed "northstardust-" instead: the Organization
            // index ("northstardust-organizations"), the last-
            // selected Organization pointer
            // ("northstardust-selected-organization"), and one
            // per-Organization document
            // ("northstardust-organization-<id>", see
            // OrganizationService.ts) for however many Organizations
            // exist. Removing a single fixed key that's never
            // written left this button a no-op: a corrupted session
            // would still be sitting in storage after "recovering",
            // and the app would crash again immediately on reload.
            // Clearing every "northstardust-"-prefixed key (rather
            // than importing OrganizationService and asking it to
            // enumerate them, which could itself throw if the very
            // data it needs to read is what's corrupted) actually
            // empties out whatever caused the crash.
            const keysToRemove: string[] = [];
            for (let i = 0; i < localStorage.length; i++) {
                const key = localStorage.key(i);
                if (key && key.startsWith("northstardust-")) {
                    keysToRemove.push(key);
                }
            }
            keysToRemove.forEach(key => localStorage.removeItem(key));
        } catch {
            // Ignore -- storage may be unavailable.
        }
        // The Organizations themselves are in IndexedDB (IndexedDbStorage.ts): the whole database is deleted too. The deletion
        // waits for this page's open connection, which the reload closes, and the app's next start waits for the deletion.
        try {
            const deletion = indexedDB.deleteDatabase("northstardust");
            const reload = () => { window.location.href = "/"; };
            deletion.onsuccess = reload;
            deletion.onerror = reload;
            deletion.onblocked = reload;
            return;
        } catch {
            // Ignore -- IndexedDB may be unavailable.
        }
        window.location.href = "/";
    };

    render() {

        if (!this.state.error) {
            return this.props.children;
        }

        if (this.state.reloading) {
            return null;
        }

        return (
            <div className="error-boundary">
                <h1>Something went wrong.</h1>
                <p>
                    North Stardust Studio hit an unexpected error and
                    couldn&apos;t display this page.
                </p>
                <p className="error-boundary-detail">
                    {this.state.error.message}
                </p>
                <div className="error-boundary-actions">
                    <AddButton onClick={this.handleReload}>
                        Reload
                    </AddButton>
                    <AddButton onClick={this.handleClearAndReload}>
                        Clear Saved Interview &amp; Reload
                    </AddButton>
                </div>
            </div>
        );

    }

}

export default ErrorBoundary;
