import type { AppState } from '../types';

export const STORAGE_KEY = 'tech-vector.state';
export const STORAGE_VERSION = 1;

export interface StoredState {
  version: number;
  state: Pick<
    AppState,
    | 'selectedFaction'
    | 'researchedTechnologyIds'
    | 'plannedTechnologyIds'
    | 'plannedTechnologyOrder'
    | 'activeFilters'
    | 'searchQuery'
    | 'themePreference'
    | 'descriptionVisibility'
  >;
}

export const serializeState = (state: AppState) =>
  JSON.stringify({
    version: STORAGE_VERSION,
    state: {
      selectedFaction: state.selectedFaction,
      researchedTechnologyIds: state.researchedTechnologyIds,
      plannedTechnologyIds: state.plannedTechnologyIds,
      plannedTechnologyOrder: state.plannedTechnologyOrder,
      activeFilters: state.activeFilters,
      searchQuery: state.searchQuery,
      themePreference: state.themePreference,
      descriptionVisibility: state.descriptionVisibility,
    },
  } satisfies StoredState);

export const deserializeState = (value: string | null): Partial<AppState> | null => {
  if (!value) return null;
  try {
    const parsed = JSON.parse(value) as StoredState;
    return parsed.version === STORAGE_VERSION && parsed.state ? parsed.state : null;
  } catch {
    return null;
  }
};

export const saveState = (state: AppState) => localStorage.setItem(STORAGE_KEY, serializeState(state));
export const loadState = () => deserializeState(localStorage.getItem(STORAGE_KEY));
