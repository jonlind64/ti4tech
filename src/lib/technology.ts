import type { ActiveFilters, TechColor, Technology } from '../types';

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
    ([color, amount]) => `${amount} ${colorLabels[color]}`,
  );
  return parts.length ? `Missing prerequisites: ${parts.join(', ')}` : 'All prerequisites are met.';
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
  researchable: boolean,
  isPlanned: boolean,
  isResearched: boolean,
  factionLabel: string,
) => {
  const searchable = [technology.name, technology.description, technology.unit ?? '', factionLabel].join(' ').toLowerCase();
  const normalizedQuery = query.trim().toLowerCase();
  return (
    (!normalizedQuery || searchable.includes(normalizedQuery)) &&
    (!filters.colors.length || (technology.color !== null && filters.colors.includes(technology.color))) &&
    (!filters.unitUpgradesOnly || technology.type === 'unit-upgrade') &&
    (!filters.researchableOnly || researchable) &&
    (!filters.plannedOnly || isPlanned) &&
    (!filters.researchedOnly || isResearched) &&
    (filters.showFactionTechnologies || !technology.faction)
  );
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
