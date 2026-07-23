/**
 * Usage: node scripts/normalize-data.mjs /path/to/technologies.json
 * Input is the upstream source JSON. Output is the small offline app dataset.
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';

const sourcePath = process.argv[2] ?? resolve('data/technologies.source.json');
const targetPath = resolve('src/data/technologies.json');
const allowedTypes = new Set(['color', 'faction', 'unit-upgrade']);
const allowedColors = new Set(['blue', 'green', 'yellow', 'red']);
const raw = JSON.parse(await readFile(sourcePath, 'utf8'));
const warnings = [];

if (!Array.isArray(raw)) throw new Error('Expected the source JSON to be an array.');

const unitFromName = (name) => name.replace(/\s+(I|II)$/u, '').trim();
const normal = raw
  .filter((entry) => entry?.source === 'base')
  .map((entry, index) => {
    const label = entry?.id || `Base Game record ${index}`;
    if (!allowedTypes.has(entry.type)) warnings.push(`${label}: unknown type "${entry.type}" was normalized as "faction".`);
    if (!Array.isArray(entry.prerequisites)) warnings.push(`${label}: missing or invalid prerequisites were normalized to an empty list.`);
    const unrecognizedPrerequisites = Array.isArray(entry.prerequisites)
      ? entry.prerequisites.filter((color) => !allowedColors.has(color))
      : [];
    if (unrecognizedPrerequisites.length) warnings.push(`${label}: ignored unrecognized prerequisites: ${unrecognizedPrerequisites.join(', ')}.`);
    if (entry.color != null && !allowedColors.has(entry.color)) warnings.push(`${label}: ignored unrecognized color "${entry.color}".`);
    const type = allowedTypes.has(entry.type) ? entry.type : 'faction';
    const prerequisites = Array.isArray(entry.prerequisites) ? entry.prerequisites.filter((color) => allowedColors.has(color)) : [];
    const record = {
      id: typeof entry.id === 'string' ? entry.id : '',
      name: typeof entry.name === 'string' ? entry.name : '',
      type,
      color: allowedColors.has(entry.color) ? entry.color : null,
      prerequisites,
      description: typeof entry.description === 'string' ? entry.description : '',
      faction: typeof entry.faction === 'string' && entry.faction ? entry.faction : null,
      unit: typeof entry.unit === 'string' && entry.unit
        ? entry.unit
        : type === 'unit-upgrade' && typeof entry.name === 'string'
          ? unitFromName(entry.name)
          : null,
      source: 'base',
    };
    return record;
  })
  .sort((a, b) => a.name.localeCompare(b.name));

await mkdir(dirname(targetPath), { recursive: true });
await writeFile(targetPath, `${JSON.stringify(normal, null, 2)}\n`);
for (const warning of warnings) console.warn(`Warning: ${warning}`);
console.log(`Normalized ${normal.length} Base Game technologies to ${targetPath}`);
