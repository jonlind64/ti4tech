import { readFile } from 'node:fs/promises';

const data = JSON.parse(await readFile('src/data/technologies.json', 'utf8'));
const factions = JSON.parse(await readFile('src/data/base-game-factions.json', 'utf8'));
const colors = new Set(['blue', 'green', 'yellow', 'red']);
const validTypes = new Set(['color', 'faction', 'unit-upgrade']);
const errors = [];
const warnings = [];
const ids = new Set();
const factionIds = new Set(factions.map((faction) => faction.id));

if (!Array.isArray(data)) errors.push('Normalized data must be an array.');
for (const [index, tech] of data.entries()) {
  const label = `record ${index}${tech?.id ? ` (${tech.id})` : ''}`;
  if (!tech?.id) errors.push(`${label}: missing ID.`);
  if (!tech?.name) errors.push(`${label}: missing name.`);
  if (tech?.source !== 'base') errors.push(`${label}: source must be exactly "base".`);
  if (tech?.id && ids.has(tech.id)) errors.push(`${label}: duplicate technology ID.`);
  if (tech?.id) ids.add(tech.id);
  if (!validTypes.has(tech?.type)) errors.push(`${label}: unrecognized type "${tech?.type}".`);
  if (!Array.isArray(tech?.prerequisites)) errors.push(`${label}: prerequisites must be an array.`);
  for (const prerequisite of tech?.prerequisites ?? []) {
    if (!colors.has(prerequisite)) errors.push(`${label}: unrecognized prerequisite "${prerequisite}".`);
  }
  if (tech?.color !== null && !colors.has(tech?.color)) errors.push(`${label}: unrecognized color "${tech?.color}".`);
  if (tech?.type === 'faction' && !tech?.faction) errors.push(`${label}: faction technology is missing a faction.`);
  if (tech?.faction && !factionIds.has(tech.faction)) errors.push(`${label}: references unknown Base Game faction "${tech.faction}".`);
  if (tech?.type === 'unit-upgrade' && !tech?.unit) warnings.push(`${label}: unit upgrade has no identifiable unit label.`);
}

for (const faction of factions) {
  if (!faction?.id || !faction?.name) errors.push('Faction setup data: every faction needs an ID and display name.');
  for (const id of [...(faction?.startingTechnologyIds ?? []), ...(faction?.startingTechnologyChoice?.technologyIds ?? [])]) {
    const technology = data.find((candidate) => candidate.id === id);
    if (!technology) errors.push(`${faction.id}: starting technology "${id}" does not exist.`);
    else if (technology.faction && technology.faction !== faction.id) errors.push(`${faction.id}: starting technology "${id}" belongs exclusively to another faction.`);
  }
  for (const id of faction?.factionTechnologyIds ?? []) {
    const technology = data.find((candidate) => candidate.id === id);
    if (!technology) errors.push(`${faction.id}: faction technology "${id}" does not exist.`);
    else if (technology.faction !== faction.id) errors.push(`${faction.id}: faction technology "${id}" does not belong to this faction.`);
  }
}

for (const warning of warnings) console.warn(`Warning: ${warning}`);
if (errors.length) {
  for (const error of errors) console.error(`Error: ${error}`);
  process.exitCode = 1;
} else {
  console.log(`Data validation passed: ${data.length} Base Game technologies, ${factions.length} Base Game factions, ${warnings.length} warning(s).`);
}
