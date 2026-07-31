import { missingPrerequisites, sortTechnologiesByPrerequisites, technologyState } from '../lib/technology';
import type { TechColor, Technology, ViewMode } from '../types';
import { TechnologyCard } from './TechnologyCard';

interface Props {
  technologies: Technology[];
  calculationTechnologies: Technology[];
  researchedIds: string[];
  plannedOrder: string[];
  viewMode: ViewMode;
  selectedId: string | null;
  relatedIds: Set<string>;
  goalId: string | null;
  mode?: 'overview' | 'faction';
  hideSectionHeading?: boolean;
  onStatusChange: (id: string, status: 'none' | 'planned' | 'researched') => void;
  onSetGoal: (id: string | null) => void;
  onInspect: (id: string) => void;
}

type Section = {
  id: 'blue' | 'green' | 'yellow' | 'red' | 'unit' | 'faction';
  title: string;
  description: string;
};

const sections: Section[] = [
  { id: 'blue', title: 'Blue', description: 'Mobility and navigation' },
  { id: 'green', title: 'Green', description: 'Biology and action efficiency' },
  { id: 'yellow', title: 'Yellow', description: 'Industry and economy' },
  { id: 'red', title: 'Red', description: 'Warfare and combat' },
  { id: 'unit', title: 'Unit Upgrades', description: 'Improved units' },
] as const;

export function TechnologyGrid(props: Props) {
  const activeSections: Section[] = props.mode === 'faction'
    ? [{ id: 'faction', title: 'Faction Technologies', description: 'Faction-specific research and unit upgrades' }]
    : [...sections, ...(props.technologies.some((technology) => technology.faction) ? [{ id: 'faction' as const, title: 'Faction Technologies', description: 'Other factions — reference only' }] : [])];
  const group = (section: Section['id']) => section === 'faction'
    ? props.technologies.filter((technology) => Boolean(technology.faction))
    : props.technologies.filter((technology) => section === 'unit' ? technology.type === 'unit-upgrade' : technology.type === 'color' && technology.color === section);
  const unlockCandidates = (technology: Technology, missing: Partial<Record<TechColor, number>>) => props.calculationTechnologies.filter((candidate) => candidate.id !== technology.id && candidate.color && missing[candidate.color] && !props.researchedIds.includes(candidate.id));
  return <div className="technology-sections">
    {activeSections.map((section) => {
      const technologies = sortTechnologiesByPrerequisites(group(section.id));
      const headingId = `${props.mode === 'faction' ? 'selected' : 'overview'}-${section.id}-heading`;
      const content = <div className="technology-list">
          {technologies.map((technology) => {
            const missing = missingPrerequisites(technology, props.calculationTechnologies, props.researchedIds);
            const isAvailable = props.calculationTechnologies.some((candidate) => candidate.id === technology.id);
            return <TechnologyCard key={technology.id} technology={technology} state={technologyState(technology, props.calculationTechnologies, props.researchedIds, props.plannedOrder)} planPosition={props.plannedOrder.indexOf(technology.id) + 1 || null} missing={missing} viewMode={props.viewMode} selected={props.selectedId === technology.id} related={props.relatedIds.has(technology.id)} isGoal={props.goalId === technology.id} available={isAvailable} availableTechnologies={props.technologies} unlockCandidates={unlockCandidates(technology, missing)} onStatusChange={(status) => props.onStatusChange(technology.id, status)} onSetGoal={() => props.onSetGoal(technology.id)} onClearGoal={() => props.onSetGoal(null)} onInspect={() => props.onInspect(technology.id)} />;
          })}
          {!technologies.length && <p className="empty-state">No technologies match these filters.</p>}
        </div>;

      if (props.hideSectionHeading && section.id === 'faction') {
        return <section className={`technology-section technology-section--${section.id}`} key={section.id}>{content}</section>;
      }

      if (section.id === 'unit' || section.id === 'faction') {
        return <details className={`technology-section technology-section--${section.id}`} key={section.id} open>
          <summary className="section-heading collapsible-summary"><div><p className="eyebrow">{section.description}</p><h2 id={headingId}>{section.title}</h2></div><div className="collapsible-summary__end"><span>{technologies.length}</span><span className="collapsible-indicator" aria-hidden="true">▾</span></div></summary>
          {content}
        </details>;
      }

      return <section className={`technology-section technology-section--${section.id}`} key={section.id} aria-labelledby={headingId}>
        <header className="section-heading"><div><p className="eyebrow">{section.description}</p><h2 id={headingId}>{section.title}</h2></div><span>{technologies.length}</span></header>
        {content}
      </section>;
    })}
  </div>;
}
