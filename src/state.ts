import { loadState } from './lib/storage';
import type { ActiveFilters, AppState, TechColor, ThemePreference } from './types';

export const defaultFilters: ActiveFilters = {
  colors: [],
  unitUpgradesOnly: false,
  researchableOnly: false,
  plannedOnly: false,
  researchedOnly: false,
  showFactionTechnologies: true,
  showAllFactionTechnologies: false,
};

export const defaultState = (): AppState => ({
  selectedFaction: null,
  researchedTechnologyIds: [],
  plannedTechnologyIds: [],
  plannedTechnologyOrder: [],
  activeFilters: defaultFilters,
  searchQuery: '',
  themePreference: 'system',
  descriptionVisibility: true,
  selectedTechnologyId: null,
});

export const initialState = (): AppState => ({ ...defaultState(), ...loadState() });

export type Action =
  | { type: 'setFaction'; faction: string | null }
  | { type: 'setStatus'; id: string; status: 'none' | 'planned' | 'researched' }
  | { type: 'movePlan'; id: string; direction: 'up' | 'down' }
  | { type: 'setSearch'; query: string }
  | { type: 'toggleColor'; color: TechColor }
  | { type: 'setFilter'; filter: Exclude<keyof ActiveFilters, 'colors'>; value: boolean }
  | { type: 'clearFilters' }
  | { type: 'setTheme'; theme: ThemePreference }
  | { type: 'toggleDescriptions' }
  | { type: 'selectTechnology'; id: string | null }
  | { type: 'clearPlanned' }
  | { type: 'clearProgress' }
  | { type: 'resetAll' };

const without = (ids: readonly string[], id: string) => ids.filter((candidate) => candidate !== id);

export const appReducer = (state: AppState, action: Action): AppState => {
  switch (action.type) {
    case 'setFaction':
      return { ...state, selectedFaction: action.faction, selectedTechnologyId: null };
    case 'setStatus': {
      const planned = without(state.plannedTechnologyIds, action.id);
      const order = without(state.plannedTechnologyOrder, action.id);
      const researched = without(state.researchedTechnologyIds, action.id);
      if (action.status === 'planned') return { ...state, plannedTechnologyIds: [...planned, action.id], plannedTechnologyOrder: [...order, action.id], researchedTechnologyIds: researched };
      if (action.status === 'researched') return { ...state, plannedTechnologyIds: planned, plannedTechnologyOrder: order, researchedTechnologyIds: [...researched, action.id] };
      return { ...state, plannedTechnologyIds: planned, plannedTechnologyOrder: order, researchedTechnologyIds: researched };
    }
    case 'movePlan': {
      const index = state.plannedTechnologyOrder.indexOf(action.id);
      const target = action.direction === 'up' ? index - 1 : index + 1;
      if (index < 0 || target < 0 || target >= state.plannedTechnologyOrder.length) return state;
      const order = [...state.plannedTechnologyOrder];
      [order[index], order[target]] = [order[target], order[index]];
      return { ...state, plannedTechnologyOrder: order };
    }
    case 'setSearch': return { ...state, searchQuery: action.query };
    case 'toggleColor': return {
      ...state,
      activeFilters: {
        ...state.activeFilters,
        colors: state.activeFilters.colors.includes(action.color)
          ? state.activeFilters.colors.filter((color) => color !== action.color)
          : [...state.activeFilters.colors, action.color],
      },
    };
    case 'setFilter': return { ...state, activeFilters: { ...state.activeFilters, [action.filter]: action.value } };
    case 'clearFilters': return { ...state, activeFilters: defaultFilters, searchQuery: '' };
    case 'setTheme': return { ...state, themePreference: action.theme };
    case 'toggleDescriptions': return { ...state, descriptionVisibility: !state.descriptionVisibility };
    case 'selectTechnology': return { ...state, selectedTechnologyId: action.id };
    case 'clearPlanned': return { ...state, plannedTechnologyIds: [], plannedTechnologyOrder: [] };
    case 'clearProgress': return { ...state, researchedTechnologyIds: [], plannedTechnologyIds: [], plannedTechnologyOrder: [] };
    case 'resetAll': return defaultState();
  }
};
