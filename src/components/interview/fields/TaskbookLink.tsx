import { ReactNode } from "react";
import { useInRouterContext, useLocation, useNavigate } from "react-router-dom";
import TextLink from "./TextLink.tsx";
import { openPlace } from "../tiles/openPlace.ts";

/**
 * A TEXT LINK TO THE TASKBOOK'S ACTIVITIES, at a person's card (the Taskbook, T8: an Activity card says where its hours go in one line and links to where they
 * are placed). Back returns where it was opened from. (Outside the app's router -- a page drawn on its own -- it is plain words.)
 */
export default function TaskbookLink({ children, person, activity, ariaLabel }: { children: ReactNode; person: string; activity: string; ariaLabel: string }) {
    return useInRouterContext()
        ? <RoutedLink person={person} activity={activity} ariaLabel={ariaLabel}>{children}</RoutedLink>
        : <span>{children}</span>;
}

function RoutedLink({ children, person, activity, ariaLabel }: { children: ReactNode; person: string; activity: string; ariaLabel: string }) {
    const navigate = useNavigate();
    const location = useLocation();
    return (
        <TextLink aria-label={ariaLabel} onClick={() => openPlace(navigate, { kind: "taskbook", tab: "activities", person, row: activity }, { pathname: location.pathname, state: location.state })}>
            {children}
        </TextLink>
    );
}
