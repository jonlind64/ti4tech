import type { ActiveFilters, AppState, TechColor, ThemePreference, ViewMode } from '../types';

export const STORAGE_KEY = 'tech-vector.state';
export const STORAGE_VERSION = 2;

type PersistedState = Omit<AppState, 'selectedTechnologyId'>;

export interface StoredState {
  version: number;
  state: PersistedState;
}

const colors: TechColor[] = ['blue', 'green', 'yellow', 'red'];
const defaultFilters = (): ActiveFilters => ({
  colors: [],
  unitUpgradesOnly: false,
  status: 'all',
  showFactionTechnologies: true,
  showAllFactionTechnologies: false,
});

const stringArray = (value: unknown) => Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [];
const isTheme = (value: unknown): value is ThemePreference => value === 'system' || value === 'light' || value === 'dark';
const isView = (value: unknown): value is ViewMode => value === 'compact' || value === 'detailed';

const migrateFilters = (value: unknown): ActiveFilters => {
  const legacy = value as Partial<Record<string, unknown>> | null;
  const legacyStatus = legacy?.status;
  const status = legacyStatus === 'researched' || legacyStatus === 'researchable' || legacyStatus === 'planned' || legacyStatus === 'locked'
    ? legacyStatus
    : legacy?.researchableOnly ? 'researchable'
      : legacy?.plannedOnly ? 'planned'
        : legacy?.researchedOnly ? 'researched'
          : 'all';
  return {
    ...defaultFilters(),
    colors: stringArray(legacy?.colors).filter((color): color is TechColor => colors.includes(color as TechColor)),
    unitUpgradesOnly: Boolean(legacy?.unitUpgradesOnly),
    status,
    showFactionTechnologies: legacy?.showFactionTechnologies !== false,
    showAllFactionTechnologies: Boolean(legacy?.showAllFactionTechnologies),
  };
};

const migrate = (parsed: unknown): Partial<AppState> | null => {
  if (!parsed || typeof parsed !== 'object') return null;
  const record = parsed as { version?: unknown; state?: unknown };
  if (!record.state || typeof record.state !== 'object') return null;
  const old = record.state as Partial<Record<string, unknown>>;
  const version = record.version;
  if (version !== 1 && version !== STORAGE_VERSION) return null;
  return {
    selectedFaction: typeof old.selectedFaction === 'string' ? old.selectedFaction : null,
    researchedTechnologyIds: stringArray(old.researchedTechnologyIds),
    plannedTechnologyIds: stringArray(old.plannedTechnologyIds),
    plannedTechnologyOrder: stringArray(old.plannedTechnologyOrder),
    activeFilters: migrateFilters(old.activeFilters),
    searchQuery: typeof old.searchQuery === 'string' ? old.searchQuery : '',
    themePreference: isTheme(old.themePreference) ? old.themePreference : 'system',
    viewMode: isView(old.viewMode) ? old.viewMode : old.descriptionVisibility === false ? 'compact' : old.descriptionVisibility === true ? 'detailed' : null,
    technologyGoalId: typeof old.technologyGoalId === 'string' ? old.technologyGoalId : null,
    factionSetupPromptedIds: stringArray(old.factionSetupPromptedIds),
  };
};

export const serializeState = (state: AppState) => JSON.stringify({
  version: STORAGE_VERSION,
  state: {
    selectedFaction: state.selectedFaction,
    researchedTechnologyIds: state.researchedTechnologyIds,
    plannedTechnologyIds: state.plannedTechnologyIds,
    plannedTechnologyOrder: state.plannedTechnologyOrder,
    activeFilters: state.activeFilters,
    searchQuery: state.searchQuery,
    themePreference: state.themePreference,
    viewMode: state.viewMode,
    technologyGoalId: state.technologyGoalId,
    factionSetupPromptedIds: state.factionSetupPromptedIds,
  } satisfies PersistedState,
} satisfies StoredState);

export const deserializeState = (value: string | null): Partial<AppState> | null => {
  if (!value) return null;
  try { return migrate(JSON.parse(value)); } catch { return null; }
};

export const saveState = (state: AppState) => localStorage.setItem(STORAGE_KEY, serializeState(state));
export const loadState = () => deserializeState(localStorage.getItem(STORAGE_KEY));
