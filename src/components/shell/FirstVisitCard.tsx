import type { ReactNode } from "react";

import ListStatic from "../interview/fields/ListStatic.tsx";

import type { CardAsks, CardSays } from "../../data/firstVisit.ts";

const bullets = (items: readonly string[], key: string) => <ListStatic key={key} marker="bullet" lines={items.map((text, at) => ({ key: key + at, text }))} />;

/**
 * THE PARTS OF EVERY FIRST-VISIT CARD (Interface 12, section 8; owner, 2026-12-03 07:02 UTC+2: "define information from actions"): the title on the title band, in
 * the middle; what it says in the band under it, sentences and bulleted lists; what it asks set apart in the boxed line of the Capability's core principle
 * (`capability-description-principle`, no label). One drawing for the welcome, the invitation, the questionnaire's title and the tour's cards.
 */
export function FirstVisitTitle({ id, children }: { id?: string; children: ReactNode }) {
    return (
        <div className="first-visit-title-band">
            <h2 id={id} className="first-visit-title">{children}</h2>
        </div>
    );
}

export function FirstVisitSays({ says }: { says: CardSays }) {
    if (says.length === 0) {
        return null;
    }
    return (
        <div className="first-visit-says">
            {says.map((part, at) => typeof part === "string" ? <p key={at} className="first-visit-text">{part}</p> : bullets(part, "says-" + at))}
        </div>
    );
}

export function FirstVisitAsks({ asks }: { asks: CardAsks }) {
    if (!asks || asks.length === 0) {
        return null;
    }
    return (
        <div className="capability-description-principle first-visit-asks">
            {typeof asks === "string" ? <p className="first-visit-text">{asks}</p> : bullets(asks, "asks")}
        </div>
    );
}

/** The band under the title: what it says, what it asks, and anything after them (the tour's "2 of 9"). */
export function FirstVisitBody({ says, asks, children }: { says: CardSays; asks?: CardAsks; children?: ReactNode }) {
    return (
        <div className="first-visit-body">
            <FirstVisitSays says={says} />
            <FirstVisitAsks asks={asks} />
            {children}
        </div>
    );
}
