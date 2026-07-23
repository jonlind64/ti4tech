import { deserializeState, serializeState } from './lib/storage';
import { appReducer, defaultState, initialState } from './state';

describe('planning state', () => {
  beforeEach(() => localStorage.clear());

  it('keeps planned technology selection order and can move items', () => {
    let state = defaultState();
    state = appReducer(state, { type: 'setStatus', id: 'gravity-drive', status: 'planned' });
    state = appReducer(state, { type: 'setStatus', id: 'carrier-2', status: 'planned' });
    state = appReducer(state, { type: 'movePlan', id: 'carrier-2', direction: 'up' });
    expect(state.plannedTechnologyOrder).toEqual(['carrier-2', 'gravity-drive']);
  });

  it('serializes a versioned local-storage state', () => {
    let state = defaultState();
    state = appReducer(state, { type: 'setFaction', faction: 'arborec' });
    state = appReducer(state, { type: 'setStatus', id: 'neural-motivator', status: 'researched' });
    const result = deserializeState(serializeState(state));
    expect(result?.selectedFaction).toBe('arborec');
    expect(result?.researchedTechnologyIds).toEqual(['neural-motivator']);
    expect(deserializeState('{bad json')).toBeNull();
  });

  it('clears progress without changing faction and fully resets the app on request', () => {
    let state = defaultState();
    state = appReducer(state, { type: 'setFaction', faction: 'arborec' });
    state = appReducer(state, { type: 'setStatus', id: 'neural-motivator', status: 'researched' });
    state = appReducer(state, { type: 'setStatus', id: 'bioplasmosis', status: 'planned' });
    const cleared = appReducer(state, { type: 'clearProgress' });
    expect(cleared.selectedFaction).toBe('arborec');
    expect(cleared.researchedTechnologyIds).toEqual([]);
    expect(cleared.plannedTechnologyIds).toEqual([]);
    const reset = appReducer(cleared, { type: 'resetAll' });
    expect(reset).toEqual(initialState());
  });
});
