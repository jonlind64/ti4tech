import { isResearchable } from './technology';
import type { GoalPath, Technology } from '../types';

const stableCandidateOrder = (plannedOrder: readonly string[]) => (left: Technology, right: Technology) => {
  const leftPlan = plannedOrder.indexOf(left.id);
  const rightPlan = plannedOrder.indexOf(right.id);
  const leftScore = leftPlan < 0 ? Number.MAX_SAFE_INTEGER : leftPlan;
  const rightScore = rightPlan < 0 ? Number.MAX_SAFE_INTEGER : rightPlan;
  return leftScore - rightScore || left.prerequisites.length - right.prerequisites.length || left.name.localeCompare(right.name);
};

const relevantTechnologies = (goal: Technology, technologies: readonly Technology[]) => {
  const requiredColors = new Set(goal.prerequisites);
  let changed = true;
  while (changed) {
    changed = false;
    for (const technology of technologies) {
      if (technology.color && requiredColors.has(technology.color)) {
        for (const prerequisite of technology.prerequisites) {
          if (!requiredColors.has(prerequisite)) {
            requiredColors.add(prerequisite);
            changed = true;
          }
        }
      }
    }
  }
  return technologies.filter((technology) => technology.id === goal.id || (technology.color !== null && requiredColors.has(technology.color)));
};

/**
 * Breadth-first prerequisite search. The first path is minimal by number of
 * additional researches; ties are ordered with existing plan entries first.
 */
export const possibleGoalPaths = (
  goal: Technology,
  technologies: readonly Technology[],
  researchedIds: readonly string[],
  plannedOrder: readonly string[],
): GoalPath[] => {
  if (researchedIds.includes(goal.id)) return [];
  const candidates = relevantTechnologies(goal, technologies).sort(stableCandidateOrder(plannedOrder));
  const queue: { known: string[]; path: string[] }[] = [{ known: [...researchedIds], path: [] }];
  const visited = new Set<string>([researchedIds.slice().sort().join('|')]);
  const maxDepth = Math.min(10, candidates.length);
  let visitedStates = 0;

  while (queue.length && visitedStates < 12000) {
    const current = queue.shift()!;
    visitedStates += 1;
    if (current.path.length >= maxDepth) continue;
    const researchable = candidates.filter((technology) => !current.known.includes(technology.id) && isResearchable(technology, technologies, current.known));
    for (const technology of researchable) {
      const path = [...current.path, technology.id];
      if (technology.id === goal.id) return [{ technologyIds: path, additionalResearches: path.length }];
      const known = [...current.known, technology.id];
      const key = known.slice().sort().join('|');
      if (!visited.has(key)) {
        visited.add(key);
        queue.push({ known, path });
      }
    }
  }
  return [];
};
