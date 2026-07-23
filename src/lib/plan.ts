import { isResearchable, missingPrerequisites } from './technology';
import type { PlanStepValidation, Technology } from '../types';

export const validatePlan = (
  plannedOrder: readonly string[],
  technologies: readonly Technology[],
  researchedIds: readonly string[],
): PlanStepValidation[] => {
  const known = new Set(researchedIds);
  let earlierStepInvalid = false;
  return plannedOrder.map((id, index) => {
    const technology = technologies.find((candidate) => candidate.id === id);
    if (!technology) {
      earlierStepInvalid = true;
      return { id, index, status: 'unknown', missing: {} };
    }
    if (known.has(id)) return { id, index, status: 'already-researched', missing: {} };
    if (earlierStepInvalid) return { id, index, status: 'invalid-earlier-step', missing: {} };
    const missing = missingPrerequisites(technology, technologies, [...known]);
    if (Object.keys(missing).length) {
      earlierStepInvalid = true;
      return { id, index, status: 'missing-prerequisites', missing };
    }
    known.add(id);
    return { id, index, status: 'valid', missing: {} };
  });
};

export interface OptimizedPlan {
  order: string[];
  complete: boolean;
  changed: boolean;
  unresolvedIds: string[];
}

/** Stable topological ordering based on colored technology prerequisites. */
export const optimizePlanOrder = (
  plannedOrder: readonly string[],
  technologies: readonly Technology[],
  researchedIds: readonly string[],
): OptimizedPlan => {
  const remaining = [...plannedOrder];
  const known = new Set(researchedIds);
  const order: string[] = [];
  while (remaining.length) {
    const nextIndex = remaining.findIndex((id) => {
      const technology = technologies.find((candidate) => candidate.id === id);
      return technology !== undefined && isResearchable(technology, technologies, [...known]);
    });
    if (nextIndex < 0) break;
    const [id] = remaining.splice(nextIndex, 1);
    order.push(id);
    known.add(id);
  }
  const optimized = [...order, ...remaining];
  return {
    order: optimized,
    complete: remaining.length === 0,
    changed: optimized.some((id, index) => id !== plannedOrder[index]),
    unresolvedIds: remaining,
  };
};
