import type { Technology } from '../types';

interface Props {
  technologies: Technology[];
  onPlan: (id: string) => void;
  onResearch: (id: string) => void;
  onGoal: (id: string) => void;
}

export function ResearchableNow({ technologies, onPlan, onResearch, onGoal }: Props) {
  return <details className="researchable-now collapsible-panel" open><summary className="section-intro collapsible-summary"><div><p className="eyebrow">Decision-focused choices</p><h2 id="researchable-heading">Researchable Now</h2></div><div className="collapsible-summary__end"><span>{technologies.length}</span><span className="collapsible-indicator" aria-hidden="true">▾</span></div></summary><div className="collapsible-panel__body">{technologies.length ? <ul>{technologies.map((technology) => <li key={technology.id}><div><strong>{technology.name}</strong><small>{technology.type === 'unit-upgrade' ? 'Unit upgrade' : technology.type === 'faction' ? 'Faction technology' : `${technology.color} technology`} · {technology.description.slice(0, 105)}{technology.description.length > 105 ? '…' : ''}</small></div><div className="row-actions"><button className="button button--secondary" onClick={() => onPlan(technology.id)}>Add to plan</button><button className="button button--primary" onClick={() => onResearch(technology.id)}>Mark researched</button><button className="button button--quiet" onClick={() => onGoal(technology.id)}>Set as goal</button></div></li>)}</ul> : <p className="plan-empty">No new technologies are researchable now. Choose a Technology Goal to see the prerequisites you need next.</p>}</div></details>;
}
