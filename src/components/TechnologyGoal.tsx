import { useMemo, useState } from 'react';
import { missingPrerequisites, missingPrerequisiteText, prerequisiteAriaText, technologyState } from '../lib/technology';
import type { GoalPath, Technology } from '../types';
import { PrerequisiteBadge } from './PrerequisiteBadge';

interface Props {
  technologies: Technology[];
  researchedIds: string[];
  plannedOrder: string[];
  goalId: string | null;
  path: GoalPath | null;
  onChoose: (id: string | null) => void;
  onAddPath: (ids: string[]) => void;
  onReplacePath: (ids: string[]) => void;
}

export function TechnologyGoal({ technologies, researchedIds, plannedOrder, goalId, path, onChoose, onAddPath, onReplacePath }: Props) {
  const [search, setSearch] = useState('');
  const goal = technologies.find((technology) => technology.id === goalId) ?? null;
  const matches = useMemo(() => technologies.filter((technology) => technology.name.toLowerCase().includes(search.toLowerCase())).slice(0, 80), [search, technologies]);
  const state = goal ? technologyState(goal, technologies, researchedIds, plannedOrder) : null;
  const missing = goal ? missingPrerequisites(goal, technologies, researchedIds) : {};
  return <section className="technology-goal" aria-labelledby="goal-heading">
    <div className="section-intro"><div><p className="eyebrow">Optional prerequisite planner</p><h2 id="goal-heading">Technology Goal</h2></div><p>Paths are calculated only from the bundled prerequisite data; they are planning aids, not strategy recommendations.</p></div>
    <div className="goal-selector"><label htmlFor="goal-search">Search available technologies</label><input id="goal-search" type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Find a technology goal" /><label htmlFor="goal-select">Technology goal</label><select id="goal-select" value={goalId ?? ''} onChange={(event) => onChoose(event.target.value || null)}><option value="">Choose a technology</option>{matches.map((technology) => <option key={technology.id} value={technology.id}>{technology.name}</option>)}</select></div>
    {goal ? <div className="goal-result">
      <div><p className="eyebrow">Selected goal</p><h3>{goal.name}</h3><p>{goal.type === 'unit-upgrade' ? 'Unit upgrade' : goal.type === 'faction' ? 'Faction technology' : `${goal.color} technology`} · {state === 'researched' ? 'Researched' : state === 'researchable' ? 'Researchable now' : 'Not yet researchable'}</p></div>
      <div className="prerequisites" aria-label={prerequisiteAriaText(goal.prerequisites)}>{goal.prerequisites.length ? goal.prerequisites.map((color, index) => <PrerequisiteBadge key={`${color}-${index}`} color={color} />) : <span className="no-prerequisites">No prerequisites</span>}</div>
      {state === 'researched' ? <p className="goal-status">This goal is already researched.</p> : state === 'researchable' ? <p className="goal-status">This goal is researchable now.</p> : <p className="goal-status">{missingPrerequisiteText(missing)}</p>}
      {path ? <div className="possible-path"><h4>Possible path</h4><p>Minimum additional researches: {path.additionalResearches}, including this goal.</p><ol>{path.technologyIds.map((id) => <li key={id}>{technologies.find((technology) => technology.id === id)?.name ?? id}</li>)}</ol><div className="goal-actions"><button className="button button--secondary" onClick={() => onAddPath(path.technologyIds)}>Add path to plan</button><button className="button button--primary" onClick={() => onReplacePath(path.technologyIds)}>Replace current plan with path</button></div></div> : state !== 'researched' ? <p className="goal-status">No prerequisite path could be calculated from the currently available technologies.</p> : null}
      <div className="goal-actions"><button className="button button--quiet" onClick={() => onChoose(null)}>Clear goal</button><label className="choose-another" htmlFor="goal-select">Choose another goal above.</label></div>
    </div> : <p className="goal-empty">Choose an available technology to see prerequisite progress and a valid possible path.</p>}
  </section>;
}
