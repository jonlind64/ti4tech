import { factionName } from '../data/factions';
import { isResearchable, missingPrerequisites, missingPrerequisiteText, unlockedBy } from '../lib/technology';
import type { Technology } from '../types';

interface Props {
  technology: Technology | null;
  technologies: Technology[];
  researchedIds: string[];
  plannedIds: string[];
}

export function DependencyOverview({ technology, technologies, researchedIds, plannedIds }: Props) {
  if (!technology) return <section className="dependency-overview"><p className="eyebrow">Dependency overview</p><h2>Inspect a technology</h2><p>Select or focus a card to see what it needs and what it can help unlock.</p></section>;
  const unlocks = unlockedBy(technology, technologies);
  const missing = missingPrerequisites(technology, technologies, researchedIds);
  return (
    <section className="dependency-overview" aria-live="polite">
      <p className="eyebrow">Dependency overview</p>
      <h2>{technology.name}</h2>
      <dl>
        <div><dt>State</dt><dd>{researchedIds.includes(technology.id) ? 'Researched' : plannedIds.includes(technology.id) ? 'In current plan' : 'Not selected'}</dd></div>
        <div><dt>Research</dt><dd>{isResearchable(technology, technologies, researchedIds) ? 'Researchable now' : missingPrerequisiteText(missing)}</dd></div>
        {technology.faction && <div><dt>Faction</dt><dd>{factionName(technology.faction)}</dd></div>}
      </dl>
      <div className="unlocks"><h3>Helps unlock</h3>{unlocks.length ? <ul>{unlocks.map((candidate) => <li key={candidate.id}>{candidate.name}</li>)}</ul> : <p>No currently visible prerequisites are supplied by this technology.</p>}</div>
    </section>
  );
}
