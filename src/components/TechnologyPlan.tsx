import { missingPrerequisiteText } from '../lib/technology';
import { optimizePlanOrder, validatePlan } from '../lib/plan';
import type { Technology } from '../types';

interface Props {
  technologies: Technology[];
  researchedIds: string[];
  plannedOrder: string[];
  onMove: (id: string, direction: 'up' | 'down') => void;
  onOptimize: (order: string[], changed: boolean) => void;
  onClearPlan: () => void;
  onClearProgress: () => void;
  onResetPreferences: () => void;
  onResetAll: () => void;
}

const stepDescription = (status: ReturnType<typeof validatePlan>[number]) => {
  if (status.status === 'valid') return 'Valid at this step.';
  if (status.status === 'already-researched') return 'Already researched.';
  if (status.status === 'invalid-earlier-step') return 'Invalid because an earlier plan step is invalid.';
  if (status.status === 'unknown') return 'This technology is unavailable for the selected faction.';
  return `Cannot be researched at this step. ${missingPrerequisiteText(status.missing)}`;
};

export function TechnologyPlan({ technologies, researchedIds, plannedOrder, onMove, onOptimize, onClearPlan, onClearProgress, onResetPreferences, onResetAll }: Props) {
  const validation = validatePlan(plannedOrder, technologies, researchedIds);
  const optimized = optimizePlanOrder(plannedOrder, technologies, researchedIds);
  const lookup = (id: string) => technologies.find((technology) => technology.id === id);
  const nextStep = validation.find((step) => step.status === 'valid');
  const nextTechnology = nextStep ? lookup(nextStep.id) : null;
  return <section className="technology-plan" id="technology-plan" aria-labelledby="plan-heading">
    <div className="plan-heading"><div><p className="eyebrow">Your research queue</p><h2 id="plan-heading">Technology Plan</h2></div><span className="plan-count">{plannedOrder.length}</span></div>
    {plannedOrder.length ? <>
      <ol className="plan-list">{plannedOrder.map((id, index) => {
        const technology = lookup(id);
        const step = validation[index];
        return <li key={id} className={`plan-step plan-step--${step.status}`}>
          <div><span className="plan-number">{index + 1}</span><strong>{technology?.name ?? id}</strong><small>{stepDescription(step)}</small></div>
          <div className="move-controls"><button className="icon-button" onClick={() => onMove(id, 'up')} disabled={index === 0} aria-label={`Move ${technology?.name ?? id} up`}>↑</button><button className="icon-button" onClick={() => onMove(id, 'down')} disabled={index === plannedOrder.length - 1} aria-label={`Move ${technology?.name ?? id} down`}>↓</button></div>
        </li>;
      })}</ol>
      {nextTechnology && <p className="plan-next"><strong>Next researchable planned technology:</strong> {nextTechnology.name}.</p>}
      <div className="plan-optimizer"><button className="button button--secondary" onClick={() => onOptimize(optimized.order, optimized.changed)}>Optimize order</button><p>{optimized.complete ? optimized.changed ? 'A valid order is available.' : 'The current order is valid.' : 'No valid complete order can be created with the current plan. Additional prerequisite technologies are required.'}</p></div>
    </> : <p className="plan-empty">Add technologies from a card or a possible goal path to create a numbered plan.</p>}
    <div className="reset-actions">
      <button className="button button--quiet" onClick={onClearPlan} disabled={!plannedOrder.length}>Clear planned technologies</button>
      <button className="button button--quiet" onClick={onClearProgress} disabled={!plannedOrder.length && !researchedIds.length}>Clear researched and planned technologies</button>
      <button className="button button--quiet" onClick={onResetPreferences}>Reset preferences…</button>
      <button className="button button--danger" onClick={onResetAll}>Reset faction and all progress…</button>
    </div>
  </section>;
}
