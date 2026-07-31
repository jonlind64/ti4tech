import { useEffect, useMemo, useReducer, useState } from 'react';
import rawTechnologies from './data/technologies.json';
import { factionName, factionSetup } from './data/factions';
import { ConfirmDialog } from './components/ConfirmDialog';
import { FactionChangeDialog } from './components/FactionChangeDialog';
import { FactionSelector } from './components/FactionSelector';
import { FactionSetupDialog } from './components/FactionSetupDialog';
import { FilterPanel } from './components/FilterPanel';
import { GameStateSummary } from './components/GameStateSummary';
import { ResearchableNow } from './components/ResearchableNow';
import { TechnologyGoal } from './components/TechnologyGoal';
import { TechnologyGrid } from './components/TechnologyGrid';
import { TechnologyPlan } from './components/TechnologyPlan';
import { ThemeToggle } from './components/ThemeToggle';
import { ViewSelector } from './components/ViewSelector';
import { possibleGoalPaths } from './lib/goal';
import { isResearchable, matchesTechnologyFilters, technologyState, technologiesForFaction, unlockedBy } from './lib/technology';
import { saveState } from './lib/storage';
import { appReducer, initialState } from './state';
import type { FactionSetup, Technology, ViewMode } from './types';
import './styles.css';

const technologies = rawTechnologies as Technology[];
type Modal =
  | { type: 'setup'; faction: FactionSetup }
  | { type: 'faction-change'; faction: FactionSetup }
  | { type: 'replace-plan'; order: string[] }
  | { type: 'optimize-plan'; order: string[] }
  | { type: 'clear-plan' | 'clear-progress' | 'reset-preferences' | 'reset-all' };

const unique = (ids: string[]) => [...new Set(ids)];

export default function App() {
  const [state, dispatch] = useReducer(appReducer, undefined, initialState);
  const [modal, setModal] = useState<Modal | null>(null);
  const [initialViewMode] = useState<ViewMode>(() => typeof window !== 'undefined' && window.matchMedia?.('(max-width: 759px)').matches ? 'compact' : 'detailed');
  const viewMode = state.viewMode ?? initialViewMode;
  const factionScopedTechnologies = useMemo(() => technologiesForFaction(technologies, state.selectedFaction, false), [state.selectedFaction]);
  const overviewScope = useMemo(() => technologiesForFaction(technologies, state.selectedFaction, state.activeFilters.showAllFactionTechnologies), [state.selectedFaction, state.activeFilters.showAllFactionTechnologies]);
  const factionTechnologies = useMemo(() => state.selectedFaction
    ? factionScopedTechnologies.filter((technology) => technology.faction === state.selectedFaction).filter((technology) => matchesTechnologyFilters(
      technology,
      state.activeFilters,
      state.searchQuery,
      technologyState(technology, factionScopedTechnologies, state.researchedTechnologyIds, state.plannedTechnologyOrder),
      factionName(technology.faction),
    ))
    : [], [state.selectedFaction, factionScopedTechnologies, state.activeFilters, state.searchQuery, state.researchedTechnologyIds, state.plannedTechnologyOrder]);
  const overviewTechnologies = useMemo(() => overviewScope.filter((technology) => !technology.faction || (state.activeFilters.showAllFactionTechnologies && technology.faction !== state.selectedFaction)).filter((technology) => matchesTechnologyFilters(
    technology,
    state.activeFilters,
    state.searchQuery,
    technologyState(technology, factionScopedTechnologies, state.researchedTechnologyIds, state.plannedTechnologyOrder),
    factionName(technology.faction),
  )), [overviewScope, state.selectedFaction, state.activeFilters, state.searchQuery, factionScopedTechnologies, state.researchedTechnologyIds, state.plannedTechnologyOrder]);
  const researchableNow = useMemo(() => factionScopedTechnologies.filter((technology) => !state.researchedTechnologyIds.includes(technology.id) && isResearchable(technology, factionScopedTechnologies, state.researchedTechnologyIds)), [factionScopedTechnologies, state.researchedTechnologyIds]);
  const goal = factionScopedTechnologies.find((technology) => technology.id === state.technologyGoalId) ?? null;
  const goalPath = useMemo(() => goal ? possibleGoalPaths(goal, factionScopedTechnologies, state.researchedTechnologyIds, state.plannedTechnologyOrder)[0] ?? null : null, [goal, factionScopedTechnologies, state.researchedTechnologyIds, state.plannedTechnologyOrder]);
  const focusTechnology = goal ?? factionScopedTechnologies.find((technology) => technology.id === state.selectedTechnologyId) ?? null;
  const relatedIds = useMemo(() => {
    if (!focusTechnology) return new Set<string>();
    const unlocks = unlockedBy(focusTechnology, factionScopedTechnologies).map((technology) => technology.id);
    const providers = factionScopedTechnologies.filter((technology) => technology.color && focusTechnology.prerequisites.includes(technology.color)).map((technology) => technology.id);
    return new Set([...unlocks, ...providers]);
  }, [focusTechnology, factionScopedTechnologies]);

  useEffect(() => { saveState(state); }, [state]);
  useEffect(() => { document.documentElement.dataset.theme = state.themePreference; }, [state.themePreference]);

  const setStatus = (id: string, status: 'none' | 'planned' | 'researched') => dispatch({ type: 'setStatus', id, status });
  const requestFaction = (id: string | null) => {
    if (id === state.selectedFaction) return;
    if (!id) { dispatch({ type: 'setFaction', faction: null }); return; }
    const setup = factionSetup(id);
    if (!setup) return;
    const hasProgress = state.researchedTechnologyIds.length > 0 || state.plannedTechnologyOrder.length > 0;
    if (hasProgress) { setModal({ type: 'faction-change', faction: setup }); return; }
    dispatch({ type: 'setFaction', faction: id });
    if (!state.factionSetupPromptedIds.includes(id)) setModal({ type: 'setup', faction: setup });
  };
  const applyStarting = (faction: FactionSetup, ids: string[]) => {
    dispatch({ type: 'applyStartingTechnologies', ids, factionId: faction.id });
    setModal(null);
  };
  const dismissStarting = (faction: FactionSetup) => { dispatch({ type: 'markFactionSetupPrompted', factionId: faction.id }); setModal(null); };
  const addGoalPath = (ids: string[]) => dispatch({ type: 'replacePlan', order: unique([...state.plannedTechnologyOrder, ...ids.filter((id) => !state.researchedTechnologyIds.includes(id))]) });
  const replaceGoalPath = (ids: string[]) => {
    const order = ids.filter((id) => !state.researchedTechnologyIds.includes(id));
    if (state.plannedTechnologyOrder.length) setModal({ type: 'replace-plan', order });
    else dispatch({ type: 'replacePlan', order });
  };
  const performConfirm = () => {
    if (!modal) return;
    if (modal.type === 'replace-plan' || modal.type === 'optimize-plan') dispatch({ type: 'replacePlan', order: modal.order });
    if (modal.type === 'clear-plan') dispatch({ type: 'clearPlanned' });
    if (modal.type === 'clear-progress') dispatch({ type: 'clearProgress' });
    if (modal.type === 'reset-preferences') dispatch({ type: 'resetPreferences' });
    if (modal.type === 'reset-all') dispatch({ type: 'resetAll' });
    setModal(null);
  };
  const confirmDetails = modal?.type === 'replace-plan' ? ['Replace the current plan?', 'This replaces every planned technology with the selected possible path.', 'Replace plan']
    : modal?.type === 'optimize-plan' ? ['Optimize the plan order?', 'This reorders the planned technologies into the calculated valid sequence.', 'Optimize order']
      : modal?.type === 'clear-plan' ? ['Clear planned technologies?', 'This removes every technology from the current plan.', 'Clear plan']
        : modal?.type === 'clear-progress' ? ['Clear researched and planned technologies?', 'This removes current research progress and the plan. Your faction remains selected.', 'Clear progress']
          : modal?.type === 'reset-preferences' ? ['Reset application preferences?', 'This resets filters, theme selection, and card view preference.', 'Reset preferences']
            : ['Reset faction and all progress?', 'This clears the selected faction, research, plan, goal, filters, and preferences.', 'Reset everything'];

  return <div className="app-shell">
    <header className="topbar"><a className="brand" href="#top" aria-label="Tech Vector home"><span className="brand__mark" aria-hidden="true">◈</span><span><strong>TECH VECTOR</strong><small>TI4 BASE GAME</small></span></a><div className="topbar__controls"><ThemeToggle value={state.themePreference} onChange={(theme) => dispatch({ type: 'setTheme', theme })} /><a className="skip-link" href="#technology-overview">Skip to technology overview</a></div></header>
    <main id="top">
      <section className="hero"><div><p className="kicker">Technology selection tool</p><h1>Choose your next<br /><em>breakthrough.</em></h1><p className="hero__copy">A compact offline planning dashboard for Twilight Imperium Fourth Edition Base Game research.</p></div><FactionSelector selectedFaction={state.selectedFaction} onChange={requestFaction} /></section>
      <GameStateSummary faction={state.selectedFaction ? factionName(state.selectedFaction) : 'Generic technologies'} researched={state.researchedTechnologyIds.filter((id) => factionScopedTechnologies.some((technology) => technology.id === id)).length} planned={state.plannedTechnologyOrder.length} researchable={researchableNow.length} goal={goal?.name ?? null} />
      <section className="toolbar-wrap" aria-label="Research controls"><FilterPanel filters={state.activeFilters} searchQuery={state.searchQuery} onSearchChange={(query) => dispatch({ type: 'setSearch', query })} onToggleColor={(color) => dispatch({ type: 'toggleColor', color })} onSetFilter={(filter, value) => dispatch({ type: 'setFilter', filter, value })} onSetStatus={(status) => dispatch({ type: 'setStatusFilter', status })} onClear={() => dispatch({ type: 'clearFilters' })} /><ViewSelector value={viewMode} onChange={(mode) => dispatch({ type: 'setViewMode', viewMode: mode })} /></section>
      {factionTechnologies.length ? <details className="faction-technologies collapsible-panel" aria-label="Selected faction technologies" open><summary className="overview-heading collapsible-summary"><div><p className="eyebrow">{factionName(state.selectedFaction)}</p><h2>Faction Technologies</h2></div><div className="collapsible-summary__aside"><p>Faction-specific research is shown here once, before the generic overview.</p><span className="collapsible-indicator" aria-hidden="true">▾</span></div></summary><div className="collapsible-panel__body"><TechnologyGrid technologies={factionTechnologies} calculationTechnologies={factionScopedTechnologies} researchedIds={state.researchedTechnologyIds} plannedOrder={state.plannedTechnologyOrder} viewMode={viewMode} selectedId={state.selectedTechnologyId} relatedIds={relatedIds} goalId={state.technologyGoalId} mode="faction" hideSectionHeading onStatusChange={setStatus} onSetGoal={(id) => dispatch({ type: 'setGoal', id })} onInspect={(id) => dispatch({ type: 'selectTechnology', id })} /></div></details> : null}
      <ResearchableNow technologies={researchableNow} onPlan={(id) => setStatus(id, 'planned')} onResearch={(id) => setStatus(id, 'researched')} onGoal={(id) => dispatch({ type: 'setGoal', id })} />
      <details id="technology-overview" aria-label="Technology overview" className="collapsible-panel" open><summary className="overview-heading collapsible-summary"><div><p className="eyebrow">{state.selectedFaction ? factionName(state.selectedFaction) : 'Generic research'}</p><h2>Technology Overview</h2></div><div className="collapsible-summary__aside"><p>Colored diamonds show the research prerequisite for each technology.</p><span className="collapsible-indicator" aria-hidden="true">▾</span></div></summary><div className="collapsible-panel__body"><TechnologyGrid technologies={overviewTechnologies} calculationTechnologies={factionScopedTechnologies} researchedIds={state.researchedTechnologyIds} plannedOrder={state.plannedTechnologyOrder} viewMode={viewMode} selectedId={state.selectedTechnologyId} relatedIds={relatedIds} goalId={state.technologyGoalId} onStatusChange={setStatus} onSetGoal={(id) => dispatch({ type: 'setGoal', id })} onInspect={(id) => dispatch({ type: 'selectTechnology', id })} /></div></details>
      <TechnologyPlan technologies={factionScopedTechnologies} researchedIds={state.researchedTechnologyIds} plannedOrder={state.plannedTechnologyOrder} onMove={(id, direction) => dispatch({ type: 'movePlan', id, direction })} onOptimize={(order, changed) => changed && setModal({ type: 'optimize-plan', order })} onClearPlan={() => setModal({ type: 'clear-plan' })} onClearProgress={() => setModal({ type: 'clear-progress' })} onResetPreferences={() => setModal({ type: 'reset-preferences' })} onResetAll={() => setModal({ type: 'reset-all' })} />
      <TechnologyGoal technologies={factionScopedTechnologies} researchedIds={state.researchedTechnologyIds} plannedOrder={state.plannedTechnologyOrder} goalId={state.technologyGoalId} path={goalPath} onChoose={(id) => dispatch({ type: 'setGoal', id })} onAddPath={addGoalPath} onReplacePath={replaceGoalPath} />
    </main>
    <footer><p>Unofficial fan-made planning tool. Rules text is included from the bundled data source.</p></footer>
    {modal?.type === 'setup' && <FactionSetupDialog faction={modal.faction} technologies={technologies} onApply={(ids) => applyStarting(modal.faction, ids)} onDismiss={() => dismissStarting(modal.faction)} />}
    {modal?.type === 'faction-change' && <FactionChangeDialog faction={modal.faction} onKeep={() => { dispatch({ type: 'setFaction', faction: modal.faction.id }); dispatch({ type: 'markFactionSetupPrompted', factionId: modal.faction.id }); setModal(null); }} onResetAndApply={() => { dispatch({ type: 'setFaction', faction: modal.faction.id }); dispatch({ type: 'clearProgress' }); setModal({ type: 'setup', faction: modal.faction }); }} onCancel={() => setModal(null)} />}
    {modal && modal.type !== 'setup' && modal.type !== 'faction-change' && <ConfirmDialog title={confirmDetails[0]} message={confirmDetails[1]} confirmLabel={confirmDetails[2]} danger={modal.type === 'clear-plan' || modal.type === 'clear-progress' || modal.type === 'reset-all'} onConfirm={performConfirm} onCancel={() => setModal(null)} />}
  </div>;
}
