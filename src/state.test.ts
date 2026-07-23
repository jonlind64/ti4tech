import { deserializeState, serializeState } from './lib/storage';
import { appReducer, defaultState } from './state';

describe('state persistence and migration', () => {
  beforeEach(() => localStorage.clear());

  it('keeps planning order, goal, and view preference', () => {
    let state = defaultState();
    state = appReducer(state, { type: 'setStatus', id: 'gravity-drive', status: 'planned' });
    state = appReducer(state, { type: 'setStatus', id: 'carrier-2', status: 'planned' });
    state = appReducer(state, { type: 'movePlan', id: 'carrier-2', direction: 'up' });
    state = appReducer(state, { type: 'setGoal', id: 'carrier-2' });
    state = appReducer(state, { type: 'setViewMode', viewMode: 'compact' });
    const persisted = deserializeState(serializeState(state));
    expect(persisted?.plannedTechnologyOrder).toEqual(['carrier-2', 'gravity-drive']);
    expect(persisted?.technologyGoalId).toBe('carrier-2');
    expect(persisted?.viewMode).toBe('compact');
  });

  it('migrates v1 state without clearing progress', () => {
    const v1 = JSON.stringify({ version: 1, state: { selectedFaction: 'arborec', researchedTechnologyIds: ['magen-defense-grid'], plannedTechnologyIds: ['bioplasmosis'], plannedTechnologyOrder: ['bioplasmosis'], activeFilters: { colors: ['green'], researchableOnly: true, showFactionTechnologies: true }, searchQuery: 'bio', themePreference: 'dark', descriptionVisibility: false } });
    const migrated = deserializeState(v1);
    expect(migrated?.selectedFaction).toBe('arborec');
    expect(migrated?.researchedTechnologyIds).toEqual(['magen-defense-grid']);
    expect(migrated?.activeFilters?.status).toBe('researchable');
    expect(migrated?.viewMode).toBe('compact');
    expect(migrated?.technologyGoalId).toBeNull();
  });
});
