/**
 * THE DEVICE'S CLOCK (owner, 2026-12-21: "fix the time cells to fit enough. Right now they have too much space"): the time cell is the browser's own time box,
 * so it shows the device's clock. A 24-hour clock ("17:00" and its clock symbol) fits the Code step (128); a 12-hour clock ("10:30 AM") needs the Date step
 * (160). Set once on the page's root as `data-clock`, so every time cell and every column that holds one take the same width (`--control-time`, tick-cell.css).
 */
export function deviceClock(): "12" | "24" {
    try {
        const options = new Intl.DateTimeFormat(undefined, { hour: "numeric" }).resolvedOptions() as Intl.ResolvedDateTimeFormatOptions & { hourCycle?: string };
        const cycle = options.hourCycle;
        return cycle === "h11" || cycle === "h12" ? "12" : "24";
    } catch {
        return "12";
    }
}

/** Marks the page's root with the device's clock, once at start. */
export function installDeviceClock(): void {
    document.documentElement.dataset.clock = deviceClock();
}
