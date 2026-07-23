# Tech Vector — TI4 Base Game

Tech Vector is an unofficial, offline-friendly technology selection and in-game planning tool for **Twilight Imperium Fourth Edition Base Game**. It helps players scope technologies to a faction, understand colored prerequisites, track research, validate a planned sequence, and work backwards from a concrete technology goal.

Suggested Paths have deliberately been removed. The app only generates prerequisite-based paths toward a technology the player explicitly chooses; it does not make strategic recommendations.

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

# Validate Base Game technology and faction-setup data
npm run validate:data

# Run unit and component tests once
npm test

# Type-check the project
npx tsc -b

# Validate data, type-check, and create the production build
npm run build
```

## Using the planner

- Choose a faction to see generic Base Game technologies plus that faction’s technologies and faction unit upgrades. Faction technologies are promoted above the generic overview.
- On first choosing a faction, the app offers to apply its Base Game starting technologies. Starting technologies remain fully editable. The Winnu prompt presents its starting-technology choice instead of choosing one automatically.
- Use explicit **Add to plan**, **Mark researched**, and **Set as goal** controls. A card always shows one primary state: Researched, Researchable, Plan *n*, or Locked.
- The Technology Plan evaluates each numbered step in order. A valid earlier planned item counts for a later step; an invalid item never does. **Optimize order** performs a stable prerequisite-aware reordering and retains unresolved items when a complete valid sequence is impossible.
- Pick a Technology Goal from an eligible card or the searchable selector. Its “Possible path” is calculated solely from prerequisite data, starts with current research, and prefers already planned technologies when equally short paths exist. It is a planning aid, not official strategy or an optimality claim.
- Compact view prioritizes the card state, prerequisites, and actions. Detailed view also shows the unabridged rules text, metadata, missing prerequisites, “How to unlock,” and related technologies. The initial default is Compact on small screens and Detailed on larger ones; a manually selected view is saved.

## Prerequisite rules and limitations

Each researched colored technology contributes one prerequisite of its color. A technology is researchable when the researched Blue, Green, Yellow, and Red counts meet every count in its prerequisite array. Planned technologies do **not** count as researched in the main overview; they only count while validating later valid steps of the ordered plan.

The tool intentionally does not model technology skips, special faction research rules, Nekro assimilation interactions, agenda effects, relics, or other game-state modifiers. Rules text is displayed from the bundled data and is not rewritten.

## Data and validation

`src/data/technologies.json` is a local normalized copy of the machine-readable data from [surewht/ti4-mcp](https://github.com/surewht/ti4-mcp/blob/main/data/technologies.json). It contains only records whose upstream `source` is exactly `base`; the website never fetches technology data at runtime.

`src/data/base-game-factions.json` supplies stable Base Game faction IDs, display names, starting technologies or choices, and faction technology references because starting setup data is not present in the technology dataset.

`npm run validate:data` fails for critical problems, including missing or duplicate technology IDs, missing names, non-Base-Game records, unrecognized prerequisite colors, invalid faction references, invalid starting/faction technology IDs, and references to another faction’s exclusive technology. Unit upgrade identification issues are reported clearly.

## Local state and migration

State is stored only in the browser under `tech-vector.state`. Version 2 persists the selected faction, researched IDs, planned IDs and order, compatible filters, search query, theme, card view preference, Technology Goal, and faction-setup prompt state.

The version-1 migration preserves the faction, researched and planned technologies, plan order, theme, search, and compatible filters. It converts the former description preference into Compact or Detailed view where possible, adds the new fields safely, and discards obsolete Suggested Paths state without resetting progress.

## Project layout

- `src/data/technologies.json` — local normalized Base Game technology records
- `src/data/base-game-factions.json` — Base Game faction setup and starting technologies
- `scripts/normalize-data.mjs` — development-time upstream normalizer
- `scripts/validate-data.mjs` — technology and faction data integrity checks
- `src/lib/technology.ts` — pure prerequisite, filtering, and dependency logic
- `src/lib/plan.ts` — ordered plan validation and stable optimizer
- `src/lib/goal.ts` — prerequisite-only Technology Goal path search
- `src/lib/storage.ts` / `src/state.ts` — versioned persistence and reducer state
- `src/components/` — reusable responsive interface components

## Copyright and attribution

Structured technology data is derived from the open-source surewht/ti4-mcp project.
Twilight Imperium, Fantasy Flight Games, and all associated names, rules text, and intellectual property belong to their respective owners.
This is an unofficial fan-made tool and is not affiliated with or endorsed by Fantasy Flight Games.
