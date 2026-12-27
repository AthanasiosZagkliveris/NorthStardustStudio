# 22. Settings screens: other apps & Tiles

Status: **research**, written 2026-12-07. How the most used apps and design systems lay out and run their settings, what the TILES Settings are and do today (gathered from the documents and the code into one place), the two compared, and a proposal of what to fix, change and optimise, in priority order; S1 to S4, S5's reopening and S6 built and S7 done on 2026-12-07; on 2026-12-08 the owner undid S1 to S3 ("Settings have only organisation's data, not generic, and should not exist in the landing page"): no Preferences section, Settings only inside an Organisation, Date presentation and Week starts on back in the Calendar's funnel; S4's one name, S5's reopening and S6 stay, S5's list of sections is dropped ("Why do settings need a rail system?") (Records 1). Asked by the owner on 2026-12-07 (11:26 UTC+2): "Is there any document for the settings? If not follow the same process that you did with the Calendar" (the process of Research 21).

Related: Specifications 07 (the Settings specification: the screen, Appearance, Focus), Design 2 s14 (Financial pages and Global Settings) and its phone and Settings rounds 7 to 22, Guide 1 s4.4 to s4.8, Records 2 s5.5.2 (A4) and s5.5.6 (what could move), Research 21 (C1, the week's first day).

## Contents

1. [How the research was done](#1-how-the-research-was-done)
2. [How the common apps lay out and run settings](#2-how-the-common-apps-lay-out-and-run-settings)
3. [The pattern they share](#3-the-pattern-they-share)
4. [The TILES Settings today](#4-the-tiles-settings-today)
5. [Compared](#5-compared)
6. [The proposal](#6-the-proposal)
7. [Sources](#7-sources)

## 1. How the research was done

There is a specification (Specifications 07, written 2026-11-20) but no design or research document: the Settings' rules are spread over that specification, the layout rules (Design 2 s14 and the rounds of 2026-11-28 to 2026-12-01), the User Guide (4.4, 4.6, 4.7), Records 2 (A4, s5.5.6) and the code (`pages/GlobalSettings.tsx`, `framework/engine/GlobalSettings.ts`, `services/PreferencesService.ts`, `components/menu/ToolsMenu.tsx`, `components/calendar/CalendarFunnel.tsx`, `styles/pages/global-settings.css`). Section 4 gathers them. The common practice was read from the three platform guidelines (Apple, Android, Windows: S1 to S4) and from the help pages of apps a founder uses every day (Notion, Google Calendar, Outlook: S5 to S7). Xero's own help page on its organisation settings could not be read; nothing below rests on it.

## 2. How the common apps lay out and run settings

| | Apple (S1) | Android (S2, S3) | Windows (S4) | Notion, Google Calendar, Outlook (S5 to S7) |
|---|---|---|---|---|
| What goes in | "General, infrequently changed settings"; task options stay "in the screens they affect" | Infrequent preferences; frequent ones "contextual to the feature they most affect" | Configuration that rarely changes, the colour theme, an About section | Personal **Preferences** (appearance, language, week start, time zone) apart from the workspace's or calendar's own settings |
| How many | "Minimise the number of settings" | "More than 10-15 items can be overwhelming": group them under subscreens | "Keep the number of settings to a minimum" | Grouped in named sections |
| Where it opens | The app's menu; Command-Comma (,) | Last in the menu, before Help & Feedback; "always accessible, even in a signed out state" | Last in the navigation, or in the "More" menu | The settings menu at the top right (Google, Outlook); the workspace menu (Notion) |
| Layout | A window of panes, the active one marked, reopening on the last pane used | Groups with headings and dividers; on large screens a list of sections beside the chosen one | One column, scrolling, about 1000 to 1100px wide at most, section headings | A list of sections at the left, the chosen section at the right |
| Finding a setting | | Search for deep settings; a result shows the setting's name, its value and where it is | | A search box over the settings (Outlook) |
| Saving | | "Do save user preferences" | "Immediately reflect the change"; "don't require a confirmation button" | Saved at once |
| Labels | | Short nouns ("Notifications"), no "Set, Change, Edit"; the value shown under the name | Short ("Accounts", not "Account settings") | |
| Defaults | "Default settings that give the best experience to the largest number of people" | "The default most users would choose" | "Smart defaults" | Week start and date format follow the region |
| Theme | Follows the system; no copy of a system setting | "Don't override settings provided by the system" | Light, Dark, "Use system setting" in Settings | Appearance in Preferences: "Use system setting", Light, Dark |

## 3. The pattern they share

1. **Two kinds of setting, kept apart:** the **person's preferences** (appearance, how dates read, the week's first day, their name) and the **workspace's or business's settings** (shared figures, the organisation's own rules).
2. **One place, always reachable:** Settings last in the app's menu, Ctrl or Command and comma, and open whatever is on screen, signed in or not, with or without a workspace open.
3. **Task options stay with the task:** a filter, a view or a sort is changed where it is used; what applies across the app is in Settings.
4. **Few settings, grouped:** named sections, and past 10 to 15 rows a list of the sections to jump between (beside them on a wide screen).
5. **Applied at once,** no Save button; a value can go back to the app's own.
6. **Found by search:** a setting is a result of the app's search, with its section.
7. **Short labels, the value shown,** details in a help text.
8. **Reopens where it was left.**
9. **An About section at the foot:** version, terms, privacy, a way to send feedback (Windows).

## 4. The TILES Settings today

As found on 2026-12-07, when the research was done; section 6 gives what became of each change (its Outcome column).

- **Where:** Menu > Settings, or Ctrl+, (Cmd+, on an Apple device), with an Organisation open; the page `/settings`, Back and Escape return to where it was opened (Specifications 07; Guide 1 s4.4). On the Organisations screen the Menu holds Appearance (and the user's Calendar) only: no Settings, and Ctrl+, does nothing there (`ToolsMenu.tsx`).
- **Its name:** "Settings" on the screen and in the Menu (owner, 2026-11-23 17:28 UTC+2); the documents and the code still say "Global Settings" (Specifications 07, Design 2 s14, Interface 8, Records 3 and others). They are not global: they are saved with each Organisation (`GlobalSettings.ts`: "They belong to the Organization").
- **What it holds:** the Organisation's rates and limits only, in the order of the work (Design 2, round 20): Financial plan, Business stages, Channel Fee Table, Royalties & commissions, Pay & tax, Assets, Reserve. About 40 rows on one page with the Channel Fee Table's rows on top of them.
- **How it is drawn:** a dialog's layout (Design 2, round 17): the title on the title band with its "i", each section on the section band, every setting a row of a sheet (round 20), tables in one set of columns (round 19), the unit in the label (rounds 14, 15), a row's own Reset when it differs from the app's value (round 22, `RowResetButton`). Saved at once. On an upright phone: Back beside the title (round 11), every setting one row (round 9).
- **The person's preferences are elsewhere:** Appearance (Light, Sepia, Dark, Auto) is a side list of the Menu (Specifications 07); **Date presentation** (DD/MM or MM/DD) and **Week starts on** (Monday or Sunday, Research 21 C1) are in the Calendar's funnel (`CalendarFunnel.tsx`) although every date field of the app reads them (`PreferencesService`); **your name** is typed on the Organisations screen (Guide 1 s2). All four are kept on this device.
- **No way to jump** between the seven sections, and the page opens at its top each time.
- **Search** (Ctrl+K) does not find a setting.
- **Records 2, A4** (V1, "Fix"): "Every setting that belongs to a business lives with the data it governs; Global Settings keeps only per-user and per-device preferences", with s5.5.6 listing what could move. Two have moved (the income tax rate to the Plan Settings, the Opening Date to the Organisation tile); the rest has not, and Settings holds no personal preference at all, the opposite of A4.
- **A broken pointer:** Specifications 07 sends the reader to `global-settings.md`, merged into its own README on 2026-11-21.

## 5. Compared

The gaps as found on 2026-12-07; section 6's Outcome column says which were closed and which the owner kept as they are.

| Pattern (s3) | Common apps | TILES today | Gap |
|---|---|---|---|
| 1. Preferences apart from the business's settings | Yes | Only the business's in Settings; the preferences in three other places | A founder looks for the date format in Settings and finds rates |
| 2. Always reachable | Yes, with or without a workspace | Only with an Organisation open | Nothing to set on the Organisations screen but Appearance |
| 3. Task options with the task | Yes | The Calendar's view in its funnel (right); the app-wide date format and week start there too (wrong place) | Two app-wide preferences hidden in the Calendar |
| 4. Few, grouped, a list of sections | Yes | Seven named sections, about 40 rows, no list | A long scroll to Reserve |
| 5. Applied at once, back to the app's value | Yes | Yes (`RowResetButton`) | None |
| 6. Found by search | Android, Outlook | No | A setting is found only by scrolling |
| 7. Short labels, value shown, help aside | Yes | Yes (units in the labels, the "i") | None |
| 8. Reopens where it was left | Apple | Opens at the top | Small |
| 9. About at the foot | Windows | The version and the legal line live elsewhere | Later (Research 17) |
| The name | "Settings", "Preferences" | "Settings" on screen, "Global Settings" in the documents | The documents disagree with the screen |

## 6. The proposal

Every change uses the existing components (the section band and its double rule, `RadioChoice`, `OptionPicker`, `TextLink`, `RowResetButton`, the chapter rail with names, the Menu's `MenuOption`), the tints and gaps of Design 2, and the same behaviour on laptop, tablet and phone unless said. Nothing is added that the sources do not show. The Outcome column is what the app holds now: S1 to S3 and S5's list of sections are not to be built (owner, 2026-12-08: "Settings have only organisation's data, not generic, and should not exist in the landing page"; "Why do settings need a rail system?").

**First, the gaps a founder meets (about 3 hours with the checks):**

| # | Change | Why (s3, s5) | Size | Outcome |
|---|---|---|---|---|
| S1 | **Settings in two parts.** At the top, **Preferences** (kept on this device): Appearance (Light, Sepia, Dark, Auto), Date presentation (DD/MM, MM/DD), Week starts on (Monday, Sunday), Your name. Under it the Organisation's settings, its section title the Organisation's name, as today | 1 | S | Undone: no Preferences section; Settings holds the Organisation's settings only |
| S2 | **Date presentation and Week starts on leave the Calendar's funnel** for Preferences: the funnel keeps what to show (Show, Dates, Include or Calendars). Appearance stays in the Menu as well, as the quick switch (one stored choice, `ThemeService`) | 1, 3 | S | Undone: Date presentation and Week starts on stay in the Calendar's funnel |
| S3 | **Settings reachable everywhere:** on the Organisations screen the Menu shows Settings and Ctrl+, opens it, with Preferences alone | 2 | S | Undone: Settings opens only with an Organisation open, never on the Organisations screen |
| S4 | **One name, "Settings",** in every document and code comment (owner, 2026-11-23); the "i" by the title says what both parts hold; Specifications 07's pointer to `global-settings.md` removed | the name | S | Kept: "Settings" on the screen and in the documents (the code's file names, such as `GlobalSettings.tsx`, stay); the pointer to `global-settings.md` removed |

**Then (about 3 hours):**

| # | Change | Why | Size | Outcome |
|---|---|---|---|---|
| S5 | **A list of the sections** (Preferences, then the seven): on a screen wider than 900px the existing chapter rail with names at the left, each name jumping to its section and marked while it is in view; on a phone the rail's dots, as on the other pages. Settings reopens at the section last viewed on this device | 4, 8 | M | Reopening at the section last viewed: kept. The list of sections: dropped, not to be built |
| S6 | **Search finds a setting:** each setting's label is a result with its place ("Settings > Assets > Useful life"); choosing it opens Settings at that row with the focus in its box | 6 | M | Kept: Search finds a setting and opens Settings at its row |

**Then, a decision of the documents (about 1 hour):**

| # | Change | Why | Size | Outcome |
|---|---|---|---|---|
| S7 | **Records 2, A4 rewritten** to what the sources and the app agree on: a setting read by **one** card lives on that card (done for the income tax and the Opening Date); the rates read by **several** pages (stages, channel fees, royalties, pay and tax, assets, reserve) stay in the Organisation's part of Settings, because they change rarely and apply across the app (S1: "general, infrequently changed settings"); Preferences are the person's. s5.5.6's remaining rows are closed on that rule | 1, 3 | S | Done: Records 2, A4 says it |

**Later, with the Help and Data pages (not now):**

| # | Change | Why | Size | Outcome |
|---|---|---|---|---|
| S8 | **About** at the foot of Settings: the app's version, Terms, Privacy, and the Beta questionnaire's link (Research 17, Research 8) | 9 | S | Later, with the Help and Data pages |

**Kept as they are:** saved at once with no Save button, a row's own Reset, the units in the labels and the details in the "i", the sheet layout of rounds 17 to 22, Ctrl+, and Escape, the order of the sections.

## 7. Sources

- S1. Apple, Human Interface Guidelines, "Settings": https://developer.apple.com/design/human-interface-guidelines/settings
- S2. Android Developers, "Settings" (mobile design patterns): https://developer.android.com/design/ui/mobile/guides/patterns/settings
- S3. Android Open Source Project, "Android settings design guidelines": https://source.android.com/docs/core/settings/settings-guidelines
- S4. Microsoft Learn, "Guidelines for app settings" (Windows apps): https://learn.microsoft.com/en-us/windows/apps/design/app-settings/guidelines-for-app-settings
- S5. Notion Help Centre, "Account settings & preferences": https://www.notion.com/en-gb/help/account-settings
- S6. Google Calendar Help, "Change Google Calendar settings": https://support.google.com/calendar/answer/6084644
- S7. Microsoft Support, "Calendar settings in Outlook on the web": https://support.microsoft.com/en-us/outlook/calendar-settings-in-outlook-on-the-web
