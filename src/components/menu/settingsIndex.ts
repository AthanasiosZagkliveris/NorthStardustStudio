import { railId } from "../interview/rails/railItems";
import { UsageCounts } from "../../services/UsageCountService";

/**
 * WHAT SEARCH FINDS IN SETTINGS (Research 22, S6; Android: a search result shows "the title ... and the breadcrumb location of the setting"): each setting's
 * label, the section it stands in, and the anchor its row carries on the Settings page (`data-anchor`, or a section's `data-rail`). Choosing it opens Settings
 * there, the row framed and its box focused (GlobalSettings.tsx, `land`). GlobalSettings.test.tsx checks that every anchor is on the page.
 */
interface SettingEntry {
    label: string;
    section: string;
    anchor: string;
}

/** The anchor of one Settings row, by its label (a unit or a currency in brackets left out: "Tax rate (%)"). */
export function settingAnchor(label: string): string {
    return "setting-" + railId(label.replace(/\s*\([^)]*\)$/, ""));
}

const rows = (section: string, labels: readonly string[]): SettingEntry[] => labels.map(label => ({ label, section, anchor: settingAnchor(label) }));
const whole = (section: string, labels: readonly string[]): SettingEntry[] => labels.map(label => ({ label, section, anchor: railId(section) }));

export const SETTINGS_INDEX: readonly SettingEntry[] = [
    ...rows("Financial plan", ["Plan Start", "Plan Length", "Amounts", "Income Tax"]),
    ...whole("Business stages", ["Business stages", "Planning", "Launching", "Managing", "Growing"]),
    ...whole("Channel Fee Table", ["Channel Fee Table"]),
    ...rows("Royalties & commissions", ["Royalty on sales", "Affiliate network or influencer commission", "Sales agent or B2B broker commission"]),
    ...whole("Assets", ["Capitalisation limit", "Useful life", "Intangible assets"]),
    ...rows("Reserve", ["Startup Contingency Fund", "Operational Contingency Fund", "Target operating reserve"]),
    // (Only where the page shows the switch: the web and store version at its own address, Research 28, s5.)
    ...(typeof window !== "undefined" && UsageCounts.shown() ? rows("Usage counts", ["Count my use anonymously"]) : [])
];
