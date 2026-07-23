export const TECH_COLORS = ['blue', 'green', 'yellow', 'red'] as const;
export type TechColor = (typeof TECH_COLORS)[number];
export type TechType = 'color' | 'faction' | 'unit-upgrade';
export type ThemePreference = 'system' | 'light' | 'dark';
export type ViewMode = 'compact' | 'detailed';
export type TechnologyState = 'researched' | 'researchable' | 'planned' | 'locked';
export type StatusFilter = 'all' | TechnologyState;

export interface Technology {
  id: string;
  name: string;
  type: TechType;
  color: TechColor | null;
  prerequisites: TechColor[];
  description: string;
  faction: string | null;
  unit: string | null;
  source: 'base';
}

export interface ActiveFilters {
  colors: TechColor[];
  unitUpgradesOnly: boolean;
  status: StatusFilter;
  showFactionTechnologies: boolean;
  showAllFactionTechnologies: boolean;
}

export interface AppState {
  selectedFaction: string | null;
  researchedTechnologyIds: string[];
  plannedTechnologyIds: string[];
  plannedTechnologyOrder: string[];
  activeFilters: ActiveFilters;
  searchQuery: string;
  themePreference: ThemePreference;
  viewMode: ViewMode | null;
  technologyGoalId: string | null;
  factionSetupPromptedIds: string[];
  selectedTechnologyId: string | null;
}

export interface FactionSetup {
  id: string;
  name: string;
  startingTechnologyIds: string[];
  startingTechnologyChoice?: { count: number; technologyIds: string[] };
  factionTechnologyIds: string[];
}

export interface PlanStepValidation {
  id: string;
  index: number;
  status: 'valid' | 'already-researched' | 'missing-prerequisites' | 'invalid-earlier-step' | 'unknown';
  missing: Partial<Record<TechColor, number>>;
}

export interface GoalPath {
  technologyIds: string[];
  additionalResearches: number;
}
