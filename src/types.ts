export const TECH_COLORS = ['blue', 'green', 'yellow', 'red'] as const;
export type TechColor = (typeof TECH_COLORS)[number];
export type TechType = 'color' | 'faction' | 'unit-upgrade';
export type ThemePreference = 'system' | 'light' | 'dark';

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
  researchableOnly: boolean;
  plannedOnly: boolean;
  researchedOnly: boolean;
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
  descriptionVisibility: boolean;
  selectedTechnologyId: string | null;
}

export type TechStatus = 'none' | 'planned' | 'researched';
