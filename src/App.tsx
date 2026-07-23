import { useEffect, useMemo, useReducer, useState } from 'react';
import rawTechnologies from './data/technologies.json';
import { factionName } from './data/factions';
import { DependencyOverview } from './components/DependencyOverview';
import { FactionSelector } from './components/FactionSelector';
import { FilterPanel } from './components/FilterPanel';
import { ResetDialog } from './components/ResetDialog';
import { SuggestedPaths } from './components/SuggestedPaths';
import { TechnologyGrid } from './components/TechnologyGrid';
import { TechnologyPlan } from './components/TechnologyPlan';
import { ThemeToggle } from './components/ThemeToggle';
import { isResearchable, matchesTechnologyFilters, unlockedBy, technologiesForFaction } from './lib/technology';
import { saveState } from './lib/storage';
import { appReducer, initialState } from './state';
import type { TechColor, TechStatus, Technology } from './types';
import './styles.css';

const technologies = rawTechnologies as Technology[];

export default function App() {
  const [state, dispatch] = useReducer(appReducer, undefined, initialState);
  const [resetKind, setResetKind] = useState<'progress' | 'all' | null>(null);
  const scopedTechnologies = useMemo(
    () => technologiesForFaction(technologies, state.selectedFaction, state.activeFilters.showAllFactionTechnologies),
    [state.selectedFaction, state.activeFilters.showAllFactionTechnologies],
  );
  const visibleTechnologies = useMemo(() => scopedTechnologies.filter((technology) => {
    const status = state.researchedTechnologyIds.includes(technology.id) ? 'researched' : state.plannedTechnologyIds.includes(technology.id) ? 'planned' : 'none';
    return matchesTechnologyFilters(
      technology,
      state.activeFilters,
      state.searchQuery,
      isResearchable(technology, scopedTechnologies, state.researchedTechnologyIds),
      status === 'planned',
      status === 'researched',
      factionName(technology.faction),
    );
  }), [scopedTechnologies, state.activeFilters, state.searchQuery, state.researchedTechnologyIds, state.plannedTechnologyIds]);
  const selectedTechnology = scopedTechnologies.find((technology) => technology.id === state.selectedTechnologyId) ?? null;
  const relatedIds = useMemo(() => {
    if (!selectedTechnology) return new Set<string>();
    const unlocks = unlockedBy(selectedTechnology, visibleTechnologies).map((technology) => technology.id);
    const prerequisiteProviders = selectedTechnology.prerequisites.length
      ? visibleTechnologies.filter((technology) => technology.color && selectedTechnology.prerequisites.includes(technology.color)).map((technology) => technology.id)
      : [];
    return new Set([...unlocks, ...prerequisiteProviders]);
  }, [selectedTechnology, visibleTechnologies]);

  useEffect(() => { saveState(state); }, [state]);
  useEffect(() => { document.documentElement.dataset.theme = state.themePreference; }, [state.themePreference]);

  const setStatus = (id: string, status: TechStatus) => dispatch({ type: 'setStatus', id, status });
  const hasFilters = state.searchQuery || state.activeFilters.colors.length || Object.entries(state.activeFilters).some(([key, value]) => key !== 'showFactionTechnologies' && key !== 'colors' && value);

  return <div className="app-shell">
    <header className="topbar">
      <a className="brand" href="#top" aria-label="Tech Vector home"><span className="brand__mark" aria-hidden="true">◈</span><span><strong>TECH VECTOR</strong><small>TI4 BASE GAME</small></span></a>
      <div className="topbar__controls"><ThemeToggle value={state.themePreference} onChange={(theme) => dispatch({ type: 'setTheme', theme })} /><a className="skip-link" href="#technology-overview">Skip to technology overview</a></div>
    </header>
    <main id="top">
      <section className="hero">
        <div><p className="kicker">Technology selection tool</p><h1>Choose your next<br /><em>breakthrough.</em></h1><p className="hero__copy">A compact offline planning dashboard for Twilight Imperium Fourth Edition Base Game research.</p></div>
        <FactionSelector selectedFaction={state.selectedFaction} onChange={(faction) => dispatch({ type: 'setFaction', faction })} />
      </section>
      <section className="toolbar-wrap" aria-label="Research controls">
        <FilterPanel
          filters={state.activeFilters}
          searchQuery={state.searchQuery}
          descriptionVisibility={state.descriptionVisibility}
          onSearchChange={(query) => dispatch({ type: 'setSearch', query })}
          onToggleColor={(color: TechColor) => dispatch({ type: 'toggleColor', color })}
          onSetFilter={(filter, value) => dispatch({ type: 'setFilter', filter, value })}
          onClear={() => dispatch({ type: 'clearFilters' })}
          onToggleDescriptions={() => dispatch({ type: 'toggleDescriptions' })}
        />
        <p className="result-count"><strong>{visibleTechnologies.length}</strong> technologies shown{hasFilters ? ' after filters' : ''}.</p>
      </section>
      <div className="dashboard">
        <div className="dashboard__content">
          <DependencyOverview technology={selectedTechnology} technologies={visibleTechnologies} researchedIds={state.researchedTechnologyIds} plannedIds={state.plannedTechnologyIds} />
          <section id="technology-overview" aria-label="Technology overview">
            <div className="overview-heading"><div><p className="eyebrow">{state.selectedFaction ? factionName(state.selectedFaction) : 'Generic research'}</p><h2>Technology Overview</h2></div><p>Colored diamonds show the research prerequisite for each technology.</p></div>
            <TechnologyGrid
              technologies={visibleTechnologies}
              calculationTechnologies={scopedTechnologies}
              researchedIds={state.researchedTechnologyIds}
              plannedIds={state.plannedTechnologyIds}
              showDescription={state.descriptionVisibility}
              selectedId={state.selectedTechnologyId}
              relatedIds={relatedIds}
              onStatusChange={setStatus}
              onInspect={(id) => dispatch({ type: 'selectTechnology', id })}
            />
          </section>
          <SuggestedPaths technologies={scopedTechnologies} researchedIds={state.researchedTechnologyIds} plannedIds={state.plannedTechnologyIds} onPlan={(id) => setStatus(id, 'planned')} />
        </div>
        <TechnologyPlan
          technologies={scopedTechnologies}
          calculatedTechnologies={scopedTechnologies}
          researchedIds={state.researchedTechnologyIds}
          plannedOrder={state.plannedTechnologyOrder}
          onMove={(id, direction) => dispatch({ type: 'movePlan', id, direction })}
          onClearPlan={() => dispatch({ type: 'clearPlanned' })}
          onClearProgress={() => setResetKind('progress')}
          onResetAll={() => setResetKind('all')}
        />
      </div>
    </main>
    <footer><p>Unofficial fan-made planning tool. Rules text is included from the bundled data source.</p></footer>
    <ResetDialog kind={resetKind} onCancel={() => setResetKind(null)} onConfirm={() => { dispatch({ type: resetKind === 'all' ? 'resetAll' : 'clearProgress' }); setResetKind(null); }} />
  </div>;
}
