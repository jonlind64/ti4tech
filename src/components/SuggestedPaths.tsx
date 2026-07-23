import type { Technology } from '../types';
import { isResearchable } from '../lib/technology';

interface Path {
  title: string;
  explanation: string;
  picks: Technology[];
}

interface Props {
  technologies: Technology[];
  researchedIds: string[];
  plannedIds: string[];
  onPlan: (id: string) => void;
}

const firstAvailable = (technologies: Technology[], predicate: (technology: Technology) => boolean) =>
  technologies.filter(predicate).slice(0, 3);

export function SuggestedPaths({ technologies, researchedIds, plannedIds, onPlan }: Props) {
  const unselected = technologies.filter((technology) => !researchedIds.includes(technology.id) && !plannedIds.includes(technology.id));
  const paths: Path[] = [
    { title: 'Mobility', explanation: 'General planning aid: prioritize Blue technology.', picks: firstAvailable(unselected, (tech) => tech.color === 'blue') },
    { title: 'Economy', explanation: 'General planning aid: prioritize Yellow technology.', picks: firstAvailable(unselected, (tech) => tech.color === 'yellow') },
    { title: 'Combat', explanation: 'General planning aid: prioritize Red technology.', picks: firstAvailable(unselected, (tech) => tech.color === 'red') },
    { title: 'Command Token Efficiency', explanation: 'General planning aid: prioritize Green technology.', picks: firstAvailable(unselected, (tech) => tech.color === 'green') },
    { title: 'Unit Upgrade Focus', explanation: 'General planning aid: queue currently reachable unit upgrades.', picks: firstAvailable(unselected, (tech) => tech.type === 'unit-upgrade' && isResearchable(tech, technologies, researchedIds)) },
  ];
  return <section className="suggested-paths" aria-labelledby="suggested-heading">
    <div><p className="eyebrow">Optional planning aids</p><h2 id="suggested-heading">Suggested Paths</h2><p>These are transparent category-based prompts, not official strategy advice.</p></div>
    <div className="path-list">{paths.map((path) => <article className="path-card" key={path.title}><h3>{path.title}</h3><p>{path.explanation}</p>{path.picks.length ? <ul>{path.picks.map((technology) => <li key={technology.id}><span>{technology.name}</span><button className="button button--quiet" onClick={() => onPlan(technology.id)}>Plan</button></li>)}</ul> : <p className="plan-empty">No unselected matching technology.</p>}</article>)}</div>
  </section>;
}
