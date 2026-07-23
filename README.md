# Tech Vector — TI4 Base Game

Tech Vector is an unofficial, offline-friendly technology selection and planning tool for **Twilight Imperium Fourth Edition Base Game**. It helps players view a faction's eligible technology set, understand colored prerequisites, track research, and order a technology plan during a game.

## Run it locally

Prerequisite: Node.js 20 or newer.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. The app is responsive from a 320 px phone viewport through desktop widths.

## Commands

```bash
# Re-create the bundled data from a downloaded upstream JSON file
node scripts/normalize-data.mjs /path/to/technologies.json

# Validate the bundled Base Game records
npm run validate:data

# Run unit and component tests
npm test

# Validate data, type-check, and create the production build
npm run build
```

## Data

The offline dataset is [src/data/technologies.json](src/data/technologies.json). It is normalized from the machine-readable source at [surewht/ti4-mcp](https://github.com/surewht/ti4-mcp/blob/main/data/technologies.json) and contains only records whose upstream `source` is exactly `base`.

The normalizer preserves the supplied identifier, name, type, color, prerequisites, rules text, faction, and source fields. The upstream Base Game data does not provide `unit`; for a `unit-upgrade` record, the normalizer derives a conservative display-only unit label from its supplied name (for example, `Carrier II` becomes `Carrier`). No rules text is rewritten.

`npm run validate:data` checks required identifiers and names, Base Game source, unique IDs, recognized prerequisite colors, faction values for faction technologies, and unit identification for unit upgrades. Validation errors exit non-zero; noncritical unit-identification issues are printed as warnings.

## Prerequisite calculation

Every researched colored technology contributes one matching colored prerequisite. A technology is researchable when the count of researched Blue, Green, Yellow, and Red technologies meets or exceeds every count in its prerequisite array. Unit upgrades and uncolored faction technologies do not contribute a colored prerequisite. The calculation is implemented as pure functions in `src/lib/technology.ts` and covered by tests for no, repeated-color, and mixed-color requirements.

The tool intentionally does not model technology skips, special faction research rules, agenda effects, relics, or other game-state modifiers. Treat its suggested paths as general category-based planning aids rather than strategy advice.

## Saved local state

The selected faction, researched and planned technology IDs, planned order, filters, search query, description setting, and theme preference are stored only in the browser's local storage under `tech-vector.state`. The JSON payload has a `version` field so future state migrations can be made safely. No remote technology fetch occurs at runtime.

## Project layout

- `src/data/technologies.json` — local normalized Base Game records
- `scripts/normalize-data.mjs` — development-time upstream normalizer
- `scripts/validate-data.mjs` — data integrity checks
- `src/lib/technology.ts` — pure prerequisite, filtering, and dependency logic
- `src/state.ts` / `src/lib/storage.ts` — application state and persistence
- `src/components/` — reusable UI components

## Copyright and attribution

Structured technology data is derived from the open-source surewht/ti4-mcp project.
Twilight Imperium, Fantasy Flight Games, and all associated names, rules text, and intellectual property belong to their respective owners.
This is an unofficial fan-made tool and is not affiliated with or endorsed by Fantasy Flight Games.
