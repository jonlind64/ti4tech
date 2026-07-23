import technologies from '../data/technologies.json';
import { possibleGoalPaths } from './goal';
import type { Technology } from '../types';

const data = technologies as Technology[];
const tech = (id: string) => data.find((technology) => technology.id === id)!;

describe('Technology Goal paths', () => {
  it('calculates a valid minimum prerequisite path', () => {
    const [path] = possibleGoalPaths(
      tech('carrier-2'),
      data.filter((technology) => !technology.faction),
      [],
      [],
    );
    expect(path.technologyIds).toEqual(['antimass-deflectors', 'gravity-drive', 'carrier-2']);
    expect(path.additionalResearches).toBe(3);
  });

  it('prefers an already planned valid contributor when path lengths tie', () => {
    const [path] = possibleGoalPaths(
      tech('carrier-2'),
      data.filter((technology) => !technology.faction),
      [],
      ['gravity-drive'],
    );
    expect(path.technologyIds).toEqual(['antimass-deflectors', 'gravity-drive', 'carrier-2']);
  });

  it('needs no path for an already researched goal', () => {
    expect(possibleGoalPaths(tech('gravity-drive'), data, ['gravity-drive'], [])).toEqual([]);
  });
});
