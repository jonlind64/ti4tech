import { TechnologyCard } from './TechnologyCard';
import { missingPrerequisites, isResearchable } from '../lib/technology';
import type { TechStatus, Technology } from '../types';

interface Props {
  technologies: Technology[];
  calculationTechnologies: Technology[];
  researchedIds: string[];
  plannedIds: string[];
  showDescription: boolean;
  selectedId: string | null;
  relatedIds: Set<string>;
  onStatusChange: (id: string, status: TechStatus) => void;
  onInspect: (id: string) => void;
}

const sections = [
  { id: 'blue', title: 'Blue', description: 'Mobility and navigation' },
  { id: 'green', title: 'Green', description: 'Biology and action efficiency' },
  { id: 'yellow', title: 'Yellow', description: 'Industry and economy' },
  { id: 'red', title: 'Red', description: 'Warfare and combat' },
  { id: 'unit', title: 'Unit Upgrades', description: 'Improved units' },
  { id: 'faction', title: 'Faction Technologies', description: 'Faction-specific research' },
] as const;

export function TechnologyGrid(props: Props) {
  const group = (section: (typeof sections)[number]['id']) => props.technologies.filter((technology) =>
    section === 'unit' ? technology.type === 'unit-upgrade' : section === 'faction' ? technology.type === 'faction' : technology.type === 'color' && technology.color === section,
  );
  return (
    <div className="technology-sections">
      {sections.map((section) => {
        const technologies = group(section.id);
        return <section className={`technology-section technology-section--${section.id}`} key={section.id} aria-labelledby={`${section.id}-heading`}>
          <header className="section-heading"><div><p className="eyebrow">{section.description}</p><h2 id={`${section.id}-heading`}>{section.title}</h2></div><span>{technologies.length}</span></header>
          <div className="technology-list">
            {technologies.map((technology) => {
              const status: TechStatus = props.researchedIds.includes(technology.id) ? 'researched' : props.plannedIds.includes(technology.id) ? 'planned' : 'none';
              return <TechnologyCard
                key={technology.id}
                technology={technology}
                status={status}
                researchable={isResearchable(technology, props.calculationTechnologies, props.researchedIds)}
                missing={missingPrerequisites(technology, props.calculationTechnologies, props.researchedIds)}
                showDescription={props.showDescription}
                selected={props.selectedId === technology.id}
                related={props.relatedIds.has(technology.id)}
                onStatusChange={(next) => props.onStatusChange(technology.id, next)}
                onInspect={() => props.onInspect(technology.id)}
              />;
            })}
            {!technologies.length && <p className="empty-state">No technologies match these filters.</p>}
          </div>
        </section>;
      })}
    </div>
  );
}
