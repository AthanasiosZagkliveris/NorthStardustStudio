import { useState, useSyncExternalStore } from "react";
import FieldLabel, { LabelWords } from "../controls/FieldLabel.tsx";
import TextBox from "../controls/TextBox.tsx";
import { settingAnchor } from "./settingsIndex.ts";
import InfoNote from "../interview/fields/InfoNote.tsx";
import OptionPicker from "../interview/fields/OptionPicker.tsx";
import { PreferencesService, type DateFormat, type WeekStart } from "../../services/PreferencesService.ts";
import { ThemeService, type ThemeChoice } from "../../services/ThemeService.ts";

const APPEARANCES: readonly { id: ThemeChoice; label: string }[] = [
    { id: "light", label: "Light" },
    { id: "sepia", label: "Sepia" },
    { id: "dark", label: "Dark" },
    { id: "auto", label: "Auto" }
];

const DATE_FORMATS: readonly { id: DateFormat; label: string }[] = [
    { id: "EU", label: "DD/MM (EU)" },
    { id: "US", label: "MM/DD (US)" }
];

const WEEK_STARTS: readonly { id: WeekStart; label: string }[] = [
    { id: "monday", label: "Monday" },
    { id: "sunday", label: "Sunday" }
];

const preferencesState = () => ThemeService.getChoice() + ":" + PreferencesService.getDateFormat() + ":" + PreferencesService.getWeekStart();
const subscribeAll = (listener: () => void) => {
    const offTheme = ThemeService.subscribe(listener);
    const offPreferences = PreferencesService.subscribe(listener);
    return () => { offTheme(); offPreferences(); };
};

/**
 * THE PREFERENCES (Research 22, S1 and S2): the person's own choices, kept on this device for every Organisation, at the top of Settings and on their own
 * when no Organisation is open -- Appearance (as the Menu's quick switch, one stored choice: ThemeService), Date presentation and Week starts on (every date
 * field and month grid reads them: PreferencesService; they were in the Calendar's funnel) and Your name (as typed on the Organisations screen). Each a
 * Settings row (settings-field: the label with its "i", the control), in the field bands' run of the page.
 */
export default function SettingsPreferences() {

    const state = useSyncExternalStore(subscribeAll, preferencesState, preferencesState);
    const [appearance, dateFormat, weekStart] = state.split(":") as [ThemeChoice, DateFormat, WeekStart];
    const [name, setName] = useState(() => PreferencesService.getUserName());

    let bandAt = 0;
    const row = (label: string, hint: string, control: React.ReactNode) => (
        <div className="settings-field" data-band={bandAt++ % 2 === 1 ? "on" : undefined} data-anchor={settingAnchor(label)}>
            <FieldLabel className="settings-label">
                <LabelWords text={label}><InfoNote label={label} points={[hint]} /></LabelWords>
            </FieldLabel>
            <span className="settings-control">{control}</span>
        </div>
    );

    const commitName = () => {
        const trimmed = name.trim();
        if (trimmed !== "") {
            PreferencesService.setUserName(trimmed);
        }
    };

    return (
        <>
            {row(
                "Appearance",
                "Light, Sepia (warm paper for long reading), Dark, or Auto, which follows your device's light or dark setting. Also in the Menu.",
                <OptionPicker
                    label="Appearance"
                    options={APPEARANCES.map(entry => entry.label)}
                    value={APPEARANCES.find(entry => entry.id === appearance)?.label ?? ""}
                    onChange={(next) => {
                        const chosen = APPEARANCES.find(entry => entry.label === next);
                        if (chosen) {
                            ThemeService.setChoice(chosen.id);
                        }
                    }}
                />
            )}
            {row(
                "Date presentation",
                "How every date reads: day first (DD/MM) or month first (MM/DD).",
                <OptionPicker
                    label="Date presentation"
                    options={DATE_FORMATS.map(entry => entry.label)}
                    value={DATE_FORMATS.find(entry => entry.id === dateFormat)?.label ?? ""}
                    onChange={(next) => {
                        const chosen = DATE_FORMATS.find(entry => entry.label === next);
                        if (chosen) {
                            PreferencesService.setDateFormat(chosen.id);
                        }
                    }}
                />
            )}
            {row(
                "Week starts on",
                "The first day of every month in the Calendar and the date pickers.",
                <OptionPicker
                    label="Week starts on"
                    options={WEEK_STARTS.map(entry => entry.label)}
                    value={WEEK_STARTS.find(entry => entry.id === weekStart)?.label ?? ""}
                    onChange={(next) => {
                        const chosen = WEEK_STARTS.find(entry => entry.label === next);
                        if (chosen) {
                            PreferencesService.setWeekStart(chosen.id);
                        }
                    }}
                />
            )}
            {row(
                "Your name",
                "The app's user: you, who found or own the Organisations. It fills in no founder.",
                <TextBox className="interview-input settings-name" aria-label="Your name" value={name} onChange={(event) => setName(event.target.value)} onBlur={commitName} />
            )}
        </>
    );

}
