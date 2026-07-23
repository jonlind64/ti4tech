import { useMemo, useState } from 'react';
import { FACTIONS } from '../data/factions';

interface Props {
  selectedFaction: string | null;
  onChange: (faction: string | null) => void;
}

const genericLabel = 'All factions — generic technologies only';

export function FactionSelector({ selectedFaction, onChange }: Props) {
  const [search, setSearch] = useState('');
  const matchingFactions = useMemo(
    () => FACTIONS.filter((faction) => faction.name.toLowerCase().includes(search.trim().toLowerCase())),
    [search],
  );

  return (
    <div className="faction-selector">
      <label htmlFor="faction-select">Faction</label>
      <select
        id="faction-select"
        value={selectedFaction ?? 'generic'}
        onChange={(event) => onChange(event.target.value === 'generic' ? null : event.target.value)}
        aria-describedby="faction-help"
      >
        <option value="generic">{genericLabel}</option>
        {matchingFactions.map((faction) => <option key={faction.id} value={faction.id}>{faction.name}</option>)}
      </select>
      <input
        id="faction-search"
        type="search"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        placeholder="Filter the faction list"
        aria-label="Search factions"
      />
      <span id="faction-help" className="field-help">Filter, then choose a Base Game faction from the list.</span>
    </div>
  );
}
