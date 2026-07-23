import type { ActiveFilters, TechColor } from '../types';

interface Props {
  filters: ActiveFilters;
  searchQuery: string;
  descriptionVisibility: boolean;
  onSearchChange: (value: string) => void;
  onToggleColor: (color: TechColor) => void;
  onSetFilter: (key: Exclude<keyof ActiveFilters, 'colors'>, value: boolean) => void;
  onClear: () => void;
  onToggleDescriptions: () => void;
}

const colors: TechColor[] = ['blue', 'green', 'yellow', 'red'];

export function FilterPanel(props: Props) {
  const { filters, searchQuery, onSearchChange, onToggleColor, onSetFilter, onClear, descriptionVisibility, onToggleDescriptions } = props;
  const filterOptions: [Exclude<keyof ActiveFilters, 'colors'>, string][] = [
    ['unitUpgradesOnly', 'Unit upgrades'],
    ['researchableOnly', 'Researchable now'],
    ['plannedOnly', 'Planned'],
    ['researchedOnly', 'Researched'],
    ['showFactionTechnologies', 'Faction technologies'],
    ['showAllFactionTechnologies', 'All factions (override)'],
  ];
  return (
    <section className="filter-panel" aria-label="Technology filters">
      <div className="search-control">
        <label htmlFor="technology-search">Find technology</label>
        <input id="technology-search" type="search" value={searchQuery} onChange={(event) => onSearchChange(event.target.value)} placeholder="Name, rule, unit, or faction" />
      </div>
      <fieldset className="color-filter">
        <legend>Technology color</legend>
        <div className="color-filter__buttons">
          {colors.map((color) => <button key={color} className={`filter-chip filter-chip--${color} ${filters.colors.includes(color) ? 'is-active' : ''}`} onClick={() => onToggleColor(color)} aria-pressed={filters.colors.includes(color)}>{color}</button>)}
        </div>
      </fieldset>
      <div className="checkbox-filters">
        {filterOptions.map(([key, label]) => (
          <label key={key} className="check-label"><input type="checkbox" checked={filters[key]} onChange={(event) => onSetFilter(key, event.target.checked)} /> {label}</label>
        ))}
        <label className="check-label"><input type="checkbox" checked={descriptionVisibility} onChange={onToggleDescriptions} /> Full rules text</label>
      </div>
      <button className="button button--quiet filter-clear" onClick={onClear}>Clear filters</button>
    </section>
  );
}
