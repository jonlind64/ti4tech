import { PrerequisiteBadge } from './PrerequisiteBadge';
import { factionName } from '../data/factions';
import { missingPrerequisiteText, prerequisiteCounts } from '../lib/technology';
import type { TechColor, TechStatus, Technology } from '../types';

interface Props {
  technology: Technology;
  status: TechStatus;
  researchable: boolean;
  missing: Partial<Record<TechColor, number>>;
  showDescription: boolean;
  selected: boolean;
  related: boolean;
  onStatusChange: (status: TechStatus) => void;
  onInspect: () => void;
}

export function TechnologyCard({
  technology, status, researchable, missing, showDescription, selected, related, onStatusChange, onInspect,
}: Props) {
  const prerequisiteCount = prerequisiteCounts(technology.prerequisites);
  const cardClass = [
    'technology-card',
    technology.color ? `technology-card--${technology.color}` : 'technology-card--neutral',
    status !== 'none' ? `is-${status}` : '',
    researchable ? 'is-researchable' : 'is-locked',
    selected ? 'is-selected' : '',
    related ? 'is-related' : '',
  ].filter(Boolean).join(' ');
  const typeLabel = technology.type === 'unit-upgrade' ? 'Unit upgrade' : technology.type === 'faction' ? 'Faction technology' : `${technology.color} technology`;

  return (
    <article className={cardClass} onClick={onInspect} onFocus={onInspect} tabIndex={0} aria-label={`Inspect ${technology.name}`}>
      <header className="technology-card__header">
        <span className="eyebrow">{typeLabel}</span>
        {status === 'researched' && <span className="status-pill status-pill--researched">Researched</span>}
        {status === 'planned' && <span className="status-pill status-pill--planned">Planned</span>}
      </header>
      <h3>{technology.name}</h3>
      <div className="technology-card__meta">
        {technology.faction && <span>Faction: {factionName(technology.faction)}</span>}
        {technology.unit && <span>Unit: {technology.unit}</span>}
      </div>
      <div className="prerequisites" aria-label={technology.prerequisites.length ? 'Technology prerequisites' : 'No technology prerequisites'}>
        {technology.prerequisites.length ? (Object.entries(prerequisiteCount) as [TechColor, number][]).filter(([, count]) => count > 0).map(([color, count]) => (
          <PrerequisiteBadge key={color} color={color} count={count} />
        )) : <span className="no-prerequisites">No prerequisites</span>}
      </div>
      {showDescription && <p className="technology-card__description">{technology.description}</p>}
      <p className={`research-status ${researchable ? 'research-status--ready' : ''}`}>
        {status === 'researched' ? 'Already researched.' : researchable ? 'Researchable now.' : missingPrerequisiteText(missing)}
      </p>
      <div className="technology-card__actions" onClick={(event) => event.stopPropagation()}>
        <button className="button button--secondary" onClick={() => onStatusChange('planned')} aria-pressed={status === 'planned'}>
          Plan
        </button>
        <button className="button button--primary" onClick={() => onStatusChange('researched')} aria-pressed={status === 'researched'}>
          Researched
        </button>
        {status !== 'none' && <button className="button button--quiet" onClick={() => onStatusChange('none')}>Clear</button>}
      </div>
    </article>
  );
}
