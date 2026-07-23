import { factionName } from '../data/factions';
import { isResearchable, missingPrerequisites, missingPrerequisiteText, nextResearchablePlanned } from '../lib/technology';
import type { Technology } from '../types';

interface Props {
  technologies: Technology[];
  calculatedTechnologies: Technology[];
  researchedIds: string[];
  plannedOrder: string[];
  onMove: (id: string, direction: 'up' | 'down') => void;
  onClearPlan: () => void;
  onClearProgress: () => void;
  onResetAll: () => void;
}

export function TechnologyPlan({ technologies, calculatedTechnologies, researchedIds, plannedOrder, onMove, onClearPlan, onClearProgress, onResetAll }: Props) {
  const get = (id: string) => technologies.find((technology) => technology.id === id);
  const researched = researchedIds.map(get).filter((technology): technology is Technology => Boolean(technology));
  const planned = plannedOrder.map(get).filter((technology): technology is Technology => Boolean(technology));
  const nextId = nextResearchablePlanned(plannedOrder, calculatedTechnologies, researchedIds);

  return (
    <aside className="technology-plan" aria-labelledby="plan-heading">
      <div className="plan-heading"><div><p className="eyebrow">Your research queue</p><h2 id="plan-heading">Technology Plan</h2></div><span className="plan-count">{planned.length}</span></div>
      <section className="plan-block">
        <h3>Researched <span>{researched.length}</span></h3>
        {researched.length ? <ul className="compact-list">{researched.map((technology) => <li key={technology.id}>{technology.name}{technology.faction && <small>{factionName(technology.faction)}</small>}</li>)}</ul> : <p className="plan-empty">No technology marked as researched.</p>}
      </section>
      <section className="plan-block">
        <h3>Planned in selection order <span>{planned.length}</span></h3>
        {planned.length ? <ol className="plan-list">{planned.map((technology, index) => {
          const ready = isResearchable(technology, calculatedTechnologies, researchedIds);
          return <li key={technology.id} className={ready ? 'is-next' : ''}>
            <div><strong>{technology.name}</strong><small>{ready ? (nextId === technology.id ? 'Next researchable planned technology' : 'Researchable now') : missingPrerequisiteText(missingPrerequisites(technology, calculatedTechnologies, researchedIds))}</small></div>
            <div className="move-controls"><button className="icon-button" onClick={() => onMove(technology.id, 'up')} disabled={index === 0} aria-label={`Move ${technology.name} up`}>↑</button><button className="icon-button" onClick={() => onMove(technology.id, 'down')} disabled={index === planned.length - 1} aria-label={`Move ${technology.name} down`}>↓</button></div>
          </li>;
        })}</ol> : <p className="plan-empty">Plan a technology from any card to add it here.</p>}
      </section>
      <div className="reset-actions">
        <button className="button button--quiet" onClick={onClearPlan} disabled={!planned.length}>Clear plan</button>
        <button className="button button--quiet" onClick={onClearProgress} disabled={!planned.length && !researched.length}>Clear progress…</button>
        <button className="button button--danger" onClick={onResetAll}>Reset app…</button>
      </div>
    </aside>
  );
}
