import technologies from '../data/technologies.json';
import { FACTIONS } from '../data/factions';
import { isResearchable, missingPrerequisites, technologiesForFaction } from './technology';
import type { Technology } from '../types';

const data = technologies as Technology[];
const tech = (id: string) => data.find((technology) => technology.id === id)!;

describe('Base Game data filtering', () => {
  it('contains only Base Game technologies', () => {
    expect(data.length).toBe(59);
    expect(data.every((technology) => technology.source === 'base')).toBe(true);
  });

  it('shows generic technologies for every represented Base Game faction', () => {
    const generic = data.filter((technology) => !technology.faction).map((technology) => technology.id);
    for (const faction of FACTIONS) {
      const scoped = technologiesForFaction(data, faction.id).map((technology) => technology.id);
      expect(scoped).toEqual(expect.arrayContaining(generic));
    }
  });

  it('includes the selected faction and excludes other factions', () => {
    const arborec = technologiesForFaction(data, 'arborec');
    expect(arborec.some((technology) => technology.faction === 'arborec')).toBe(true);
    expect(arborec.some((technology) => technology.faction === 'barony-of-letnev')).toBe(false);
  });
});

describe('prerequisite calculation', () => {
  it('makes technologies with no prerequisites researchable', () => {
    expect(isResearchable(tech('antimass-deflectors'), data, [])).toBe(true);
  });

  it('requires multiple prerequisites of one color', () => {
    const carrier = tech('carrier-2');
    expect(missingPrerequisites(carrier, data, ['antimass-deflectors'])).toEqual({ blue: 1 });
    expect(isResearchable(carrier, data, ['antimass-deflectors', 'gravity-drive'])).toBe(true);
  });

  it('handles mixed color prerequisites', () => {
    const pds = tech('pds-2');
    expect(missingPrerequisites(pds, data, [])).toEqual({ yellow: 1, red: 1 });
    expect(isResearchable(pds, data, ['sarween-tools', 'plasma-scoring'])).toBe(true);
  });
});
