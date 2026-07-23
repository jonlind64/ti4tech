import type { ActiveFilters, TechColor, Technology, TechnologyState } from '../types';

const colorLabels: Record<TechColor, string> = {
  blue: 'Blue',
  green: 'Green',
  yellow: 'Yellow',
  red: 'Red',
};

export const prerequisiteCounts = (prerequisites: readonly TechColor[]) =>
  prerequisites.reduce<Record<TechColor, number>>(
    (counts, color) => ({ ...counts, [color]: counts[color] + 1 }),
    { blue: 0, green: 0, yellow: 0, red: 0 },
  );

/** Returns a new, deterministic prerequisite progression: none, one, two, then three. */
export const sortTechnologiesByPrerequisites = (technologies: readonly Technology[]) =>
  [...technologies].sort(
    (left, right) => left.prerequisites.length - right.prerequisites.length || left.name.localeCompare(right.name),
  );

export const researchedColorCounts = (technologies: readonly Technology[], researchedIds: readonly string[]) => {
  const selected = new Set(researchedIds);
  return technologies.reduce<Record<TechColor, number>>(
    (counts, technology) =>
      selected.has(technology.id) && technology.color
        ? { ...counts, [technology.color]: counts[technology.color] + 1 }
        : counts,
    { blue: 0, green: 0, yellow: 0, red: 0 },
  );
};

export const missingPrerequisites = (
  technology: Technology,
  technologies: readonly Technology[],
  researchedIds: readonly string[],
) => {
  const required = prerequisiteCounts(technology.prerequisites);
  const available = researchedColorCounts(technologies, researchedIds);
  return (Object.keys(required) as TechColor[]).reduce<Partial<Record<TechColor, number>>>((missing, color) => {
    const amount = Math.max(0, required[color] - available[color]);
    return amount ? { ...missing, [color]: amount } : missing;
  }, {});
};

export const isResearchable = (technology: Technology, technologies: readonly Technology[], researchedIds: readonly string[]) =>
  Object.keys(missingPrerequisites(technology, technologies, researchedIds)).length === 0;

export const missingPrerequisiteText = (missing: Partial<Record<TechColor, number>>) => {
  const parts = (Object.entries(missing) as [TechColor, number][]).map(
    ([color, amount]) => `${amount} ${colorLabels[color]}${amount === 1 ? '' : ''}`,
  );
  if (!parts.length) return 'No missing prerequisites.';
  return `Missing: ${parts.length === 1 ? parts[0] : `${parts.slice(0, -1).join(', ')} and ${parts.at(-1)}`}`;
};

export const prerequisiteAriaText = (prerequisites: readonly TechColor[]) => {
  const counts = prerequisiteCounts(prerequisites);
  const parts = (Object.entries(counts) as [TechColor, number][])
    .filter(([, count]) => count > 0)
    .map(([color, count]) => `${count === 1 ? 'one' : count} ${color === 'blue' ? 'Blue' : color === 'green' ? 'Green' : color === 'yellow' ? 'Yellow' : 'Red'} ${count === 1 ? 'technology' : 'technologies'}`);
  if (!parts.length) return 'Requires no technologies.';
  const list = parts.length === 1 ? parts[0] : `${parts.slice(0, -1).join(', ')} and ${parts.at(-1)}`;
  return `Requires ${list}.`;
};

export const unlockExplanation = (missing: Partial<Record<TechColor, number>>) => {
  const steps = (Object.entries(missing) as [TechColor, number][]).map(([color, count]) =>
    `Research ${count === 1 ? 'one additional' : `${count} additional`} ${colorLabels[color]} ${count === 1 ? 'technology' : 'technologies'}.`,
  );
  return steps;
};

/** Generic tech is always shown. Faction tech is scoped unless an explicit override is enabled. */
export const technologiesForFaction = (
  technologies: readonly Technology[],
  faction: string | null,
  showAllFactionTechnologies = false,
) =>
  technologies.filter(
    (technology) =>
      !technology.faction ||
      (faction !== null && technology.faction === faction) ||
      (faction !== null && showAllFactionTechnologies),
  );

export const matchesTechnologyFilters = (
  technology: Technology,
  filters: ActiveFilters,
  query: string,
  status: TechnologyState,
  factionLabel: string,
) => {
  const searchable = [technology.name, technology.description, technology.unit ?? '', factionLabel].join(' ').toLowerCase();
  const normalizedQuery = query.trim().toLowerCase();
  return (
    (!normalizedQuery || searchable.includes(normalizedQuery)) &&
    (!filters.colors.length || (technology.color !== null && filters.colors.includes(technology.color))) &&
    (!filters.unitUpgradesOnly || technology.type === 'unit-upgrade') &&
    (filters.status === 'all' || filters.status === status) &&
    (filters.showFactionTechnologies || !technology.faction)
  );
};

export const technologyState = (
  technology: Technology,
  technologies: readonly Technology[],
  researchedIds: readonly string[],
  plannedOrder: readonly string[],
): TechnologyState => {
  if (researchedIds.includes(technology.id)) return 'researched';
  if (plannedOrder.includes(technology.id)) return 'planned';
  return isResearchable(technology, technologies, researchedIds) ? 'researchable' : 'locked';
};

export const filterCount = (filters: ActiveFilters, query: string) => {
  const booleanCount = [filters.unitUpgradesOnly, !filters.showFactionTechnologies, filters.showAllFactionTechnologies].filter(Boolean).length;
  return filters.colors.length + booleanCount + (filters.status === 'all' ? 0 : 1) + (query.trim() ? 1 : 0);
};

export const unlockedBy = (technology: Technology, candidates: readonly Technology[]) =>
  technology.color
    ? candidates.filter((candidate) => candidate.id !== technology.id && candidate.prerequisites.includes(technology.color!))
    : [];

export const nextResearchablePlanned = (
  plannedOrder: readonly string[],
  technologies: readonly Technology[],
  researchedIds: readonly string[],
) => plannedOrder.find((id) => {
  const technology = technologies.find((candidate) => candidate.id === id);
  return technology && isResearchable(technology, technologies, researchedIds);
});
