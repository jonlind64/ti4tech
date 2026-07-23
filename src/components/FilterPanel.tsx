import { useState } from 'react';
import { filterCount } from '../lib/technology';
import type { ActiveFilters, TechColor } from '../types';

interface Props {
  filters: ActiveFilters;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onToggleColor: (color: TechColor) => void;
  onSetFilter: (key: Exclude<keyof ActiveFilters, 'colors' | 'status'>, value: boolean) => void;
  onSetStatus: (status: ActiveFilters['status']) => void;
  onClear: () => void;
}

const colors: TechColor[] = ['blue', 'green', 'yellow', 'red'];

export function FilterPanel({ filters, searchQuery, onSearchChange, onToggleColor, onSetFilter, onSetStatus, onClear }: Props) {
  const [expanded, setExpanded] = useState(() => typeof window !== 'undefined' && window.innerWidth >= 760);
  const activeCount = filterCount(filters, searchQuery);
  return <section className="filter-panel" aria-label="Technology filters">
    <div className="filter-primary">
      <div className="search-control"><label htmlFor="technology-search">Find technology</label><input id="technology-search" type="search" value={searchQuery} onChange={(event) => onSearchChange(event.target.value)} placeholder="Name, rule, unit, or faction" /></div>
      <label className="status-filter" htmlFor="status-filter">Status<select id="status-filter" value={filters.status} onChange={(event) => onSetStatus(event.target.value as ActiveFilters['status'])}><option value="all">All statuses</option><option value="researchable">Researchable now</option><option value="planned">Planned</option><option value="researched">Researched</option><option value="locked">Locked</option></select></label>
      <a className="button button--secondary plan-access" href="#technology-plan">Technology Plan</a>
      <button className="button button--quiet filters-toggle" aria-expanded={expanded} aria-controls="advanced-filters" onClick={() => setExpanded((value) => !value)}>Filters{activeCount ? ` · ${activeCount}` : ''}</button>
    </div>
    <div id="advanced-filters" className={`filter-advanced ${expanded ? 'is-open' : ''}`} hidden={!expanded}>
      <fieldset className="color-filter"><legend>Technology color</legend><div className="color-filter__buttons">{colors.map((color) => <button key={color} className={`filter-chip filter-chip--${color} ${filters.colors.includes(color) ? 'is-active' : ''}`} onClick={() => onToggleColor(color)} aria-pressed={filters.colors.includes(color)}>{color}</button>)}</div></fieldset>
      <div className="checkbox-filters"><label className="check-label"><input type="checkbox" checked={filters.unitUpgradesOnly} onChange={(event) => onSetFilter('unitUpgradesOnly', event.target.checked)} /> Unit upgrades</label><label className="check-label"><input type="checkbox" checked={filters.showFactionTechnologies} onChange={(event) => onSetFilter('showFactionTechnologies', event.target.checked)} /> Faction technologies</label><label className="check-label"><input type="checkbox" checked={filters.showAllFactionTechnologies} onChange={(event) => onSetFilter('showAllFactionTechnologies', event.target.checked)} /> All factions (overview override)</label></div>
      <button className="button button--quiet filter-clear" onClick={onClear}>Clear filters</button>
    </div>
  </section>;
}
