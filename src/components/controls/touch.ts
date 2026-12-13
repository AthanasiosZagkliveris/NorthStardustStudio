import { useEffect, useState } from "react";

/**
 * A TOUCH SCREEN: no pointer that hovers, a finger that taps (phones and tablets). The one test behind every text said the touch way (src/data/deviceWords.ts,
 * Interface 9, section 6) and the first-visit tour's words (Interface 11, section 5).
 */
const TOUCH_QUERY = "(hover: none) and (pointer: coarse)";

/** Whether this device is a touch screen, at this moment. */
export function isTouch(): boolean {
    return typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia(TOUCH_QUERY).matches;
}

/** Whether this device is a touch screen, kept in step when it changes (a tablet's keyboard and trackpad attached or taken off). */
export function useTouch(): boolean {
    const [touch, setTouch] = useState(isTouch);
    useEffect(() => {
        if (typeof window.matchMedia !== "function") {
            return;
        }
        const query = window.matchMedia(TOUCH_QUERY);
        const update = () => setTouch(query.matches);
        update();
        query.addEventListener?.("change", update);
        return () => query.removeEventListener?.("change", update);
    }, []);
    return touch;
}
