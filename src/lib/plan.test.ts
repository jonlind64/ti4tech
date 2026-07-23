import technologies from '../data/technologies.json';
import { optimizePlanOrder, validatePlan } from './plan';
import type { Technology } from '../types';

const data = technologies as Technology[];

describe('plan validation and optimization', () => {
  it('counts valid earlier planned technologies at later plan steps', () => {
    const result = validatePlan(['antimass-deflectors', 'gravity-drive', 'carrier-2'], data, []);
    expect(result.map((step) => step.status)).toEqual(['valid', 'valid', 'valid']);
  });

  it('does not count invalid earlier steps as researched', () => {
    const result = validatePlan(['carrier-2', 'gravity-drive'], data, []);
    expect(result[0]).toMatchObject({ status: 'missing-prerequisites', missing: { blue: 2 } });
    expect(result[1].status).toBe('invalid-earlier-step');
  });

  it('blocks later steps after an unavailable planned technology', () => {
    const result = validatePlan(['not-an-available-technology', 'antimass-deflectors'], data, []);
    expect(result.map((step) => step.status)).toEqual(['unknown', 'invalid-earlier-step']);
  });

  it('optimizes a plan into a valid stable sequence', () => {
    const optimized = optimizePlanOrder(['carrier-2', 'gravity-drive', 'antimass-deflectors'], data, []);
    expect(optimized.complete).toBe(true);
    expect(optimized.order).toEqual(['antimass-deflectors', 'gravity-drive', 'carrier-2']);
  });

  it('identifies unresolved plans without removing technologies', () => {
    const optimized = optimizePlanOrder(['carrier-2'], data, []);
    expect(optimized.complete).toBe(false);
    expect(optimized.order).toEqual(['carrier-2']);
  });
});
