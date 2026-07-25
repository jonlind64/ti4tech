import { factionName } from '../data/factions';
import { missingPrerequisiteText, prerequisiteAriaText, prerequisiteCounts, unlockExplanation, unlockedBy } from '../lib/technology';
import type { TechColor, Technology, TechnologyState, ViewMode } from '../types';
import { PrerequisiteBadge } from './PrerequisiteBadge';

interface Props {
  technology: Technology;
  state: TechnologyState;
  planPosition: number | null;
  missing: Partial<Record<TechColor, number>>;
  viewMode: ViewMode;
  selected: boolean;
  related: boolean;
  isGoal: boolean;
  available: boolean;
  availableTechnologies: Technology[];
  unlockCandidates: Technology[];
  onStatusChange: (status: 'none' | 'planned' | 'researched') => void;
  onSetGoal: () => void;
  onClearGoal: () => void;
  onInspect: () => void;
}

const typeLabel = (technology: Technology) => technology.type === 'unit-upgrade'
  ? 'Unit upgrade'
  : technology.type === 'faction'
    ? 'Faction technology'
    : `${technology.color} technology`;

export function TechnologyCard({
  technology, state, planPosition, missing, viewMode, selected, related, isGoal, available, availableTechnologies, unlockCandidates,
  onStatusChange, onSetGoal, onClearGoal, onInspect,
}: Props) {
  const prerequisiteCount = prerequisiteCounts(technology.prerequisites);
  const unlocks = unlockedBy(technology, availableTechnologies);
  const locked = state === 'locked';
  const needsPrerequisites = state !== 'researched' && Object.keys(missing).length > 0;
  const statusLabel = state === 'researched' ? 'Researched' : state === 'planned' ? `Plan ${planPosition}` : state === 'researchable' ? 'Researchable' : 'Locked';
  const cardClass = [
    'technology-card', technology.color ? `technology-card--${technology.color}` : 'technology-card--neutral',
    `is-${state}`, selected ? 'is-selected' : '', related ? 'is-related' : '', isGoal ? 'is-goal' : '',
  ].filter(Boolean).join(' ');

  return <article className={cardClass} onFocus={onInspect} tabIndex={0} aria-label={`Inspect ${technology.name}`}>
    <header className="technology-card__header">
      <span className="eyebrow">{typeLabel(technology)}</span>
      <span className={`status-pill status-pill--${state}`}>{statusLabel}</span>
    </header>
    <h3>{technology.name}</h3>
    <div className="prerequisites" aria-label={prerequisiteAriaText(technology.prerequisites)}>
      {technology.prerequisites.length ? (Object.entries(prerequisiteCount) as [TechColor, number][]).filter(([, count]) => count > 0).map(([color, count]) => <PrerequisiteBadge key={color} color={color} count={count} />) : <span className="no-prerequisites">No prerequisites</span>}
    </div>
    {locked && <p className="research-status research-status--locked">{missingPrerequisiteText(missing)}</p>}
    {state === 'researchable' && <p className="research-status research-status--ready">Prerequisites complete. Ready to research.</p>}
    {state === 'researched' && <p className="research-status">Already researched.</p>}
    {state === 'planned' && <p className="research-status">Queued as Plan {planPosition}.{Object.keys(missing).length ? ` ${missingPrerequisiteText(missing)}` : ''}</p>}
    {viewMode === 'detailed' && <>
      <div className="technology-card__meta">
        {technology.faction && <span>Faction: {factionName(technology.faction)}</span>}
        {technology.unit && <span>Unit: {technology.unit}</span>}
      </div>
      <p className="technology-card__description">{technology.description}</p>
      {needsPrerequisites && <details className="unlock-details"><summary>How to unlock</summary><div>{unlockExplanation(missing).map((step) => <p key={step}>{step}</p>)}{unlockCandidates.length ? <><p>Available contributors:</p><ul>{unlockCandidates.map((candidate) => <li key={candidate.id}>{candidate.name}</li>)}</ul></> : null}</div></details>}
      <details className="related-technologies"><summary>Helps unlock</summary>{unlocks.length ? <ul>{unlocks.map((candidate) => <li key={candidate.id}>{candidate.name}</li>)}</ul> : <p>No currently visible technology uses this as a colored prerequisite.</p>}</details>
    </>}
    {available ? <div className="technology-card__actions">
      {state === 'planned' ? <button className="button button--secondary" onClick={() => onStatusChange('none')}>Remove from plan</button> : <button className="button button--secondary" onClick={() => onStatusChange('planned')}>Add to plan</button>}
      {state === 'researched' ? <button className="button button--quiet" onClick={() => onStatusChange('none')}>Mark not researched</button> : <button className="button button--primary" onClick={() => onStatusChange('researched')}>Mark researched</button>}
      {isGoal ? <button className="button button--quiet" onClick={onClearGoal}>Clear goal</button> : <button className="button button--quiet" onClick={onSetGoal}>Set as goal</button>}
    </div> : <p className="technology-card__reference">Reference only: this technology is not available to the selected faction.</p>}
  </article>;
}
