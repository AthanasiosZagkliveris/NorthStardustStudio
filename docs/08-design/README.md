# The design system (Design 1 to 12)

Status: **index**, written 2026-12-23. Written by `npm run docs:index` from `tools/scripts/docs/write-index.mjs`; do not edit by hand.

Every rule of how the app looks, in one place: the map of who owns which rule (1, read it first), the layout rules with the type table and the layout check (2), the numbers of each shared part (3), the shared components (4), the colours (5), the library system (6), the assets library with the component defaults (7), the generated lists of components and fields (8, 9), the library measured against the app (10), and the library's two logs (11, 12). Until 2026-12-13 these were AI 9 and 10, Interface 1 and 13, the map at `docs/design-system.md` and Library 1 to 7; the old names stay in the log and the archive, and are listed at the end of this index.

The standard for these documents is [the standard of the documents](../standard.md); the contents of all the documents are [README.md](../README.md) and the alphabetical index is [index.md](../index.md).

| Document | Kind | What it holds | Updated |
|---|---|---|---|
| [01-design-system-map.md](01-design-system-map.md) | index | The design system: for each kind of design fact (tokens, text sizes, part sizes, components, layout, reactions, checks, history), the one document that owns it. | 2026-12-13 |
| [02-layout-rules.md](02-layout-rules.md) | rules | The measured rulebook of the Foundation pages (tokens, sizes, alignment, interactions) and the layout check. | 2026-12-23 |
| [03-layout-assets.md](03-layout-assets.md) | rules | The numbers of each shared part (the layout rules, section 19), written from the contracts under `src/library` by `npm run docs:assets`. | 2026-12-23 |
| [04-shared-components.md](04-shared-components.md) | current design | Which components are shared, with their props, and what is still hand-made. | 2026-12-21 |
| [05-colours.md](05-colours.md) | current design | The colour guide of the whole app by part (Cards, Bands, Rails, Text, Icons, Controls, Defaults): each colour's role, token, light, dark and sepia value and contrast, written from the tokens; every colour token; and what the census of the running app found against it. | 2026-12-21 |
| [06-library-system.md](06-library-system.md) | specification | The library system: the tables, the library, the inventory and the two logs, with the procedure to change an asset and the steps built. | 2026-11-28 |
| [07-assets-library.md](07-assets-library.md) | generated | The assets library: every asset, its variants and its contract. | 2026-12-14 |
| [08-components-list.md](08-components-list.md) | generated | The components, and which fields and cards use each. | 2026-12-11 |
| [09-fields-list.md](09-fields-list.md) | generated | The fields, the add buttons and the field names. | 2026-12-08 |
| [10-library-vs-app.md](10-library-vs-app.md) | generated | The library measured against the running app. | 2026-11-21 |
| [11-library-log.md](11-library-log.md) | log | The library log: every change to an asset of the library, newest on top. | 2026-12-13 |
| [12-app-structure-log.md](12-app-structure-log.md) | log | The app structure log: every change of the tables, that is of the structure of the app, newest on top. | 2026-12-02 |
