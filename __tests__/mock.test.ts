import { describe, expect, it } from 'vitest';
import { generateMockPlan } from '@/lib/ai/mock';
import { MealPlanSchema, type GenerateRequest } from '@/lib/schema';

const base: GenerateRequest = {
  days: 3,
  servings: 2,
  budget: 100,
  diet: 'none',
  allergies: [],
  mealsPerDay: ['breakfast', 'lunch', 'dinner'],
};

describe('generateMockPlan', () => {
  it('produces a schema-valid plan', () => {
    const plan = generateMockPlan(base);
    expect(MealPlanSchema.safeParse(plan).success).toBe(true);
    expect(plan.source).toBe('mock');
    expect(plan.days).toHaveLength(3);
  });

  it('is deterministic for identical input', () => {
    expect(generateMockPlan(base)).toEqual(generateMockPlan(base));
  });

  it('respects the requested meal slots', () => {
    const plan = generateMockPlan({ ...base, mealsPerDay: ['breakfast'] });
    for (const day of plan.days) {
      for (const meal of day.meals) {
        expect(meal.slot).toBe('breakfast');
      }
    }
  });

  it('never includes recipes with an allergen the user avoids', () => {
    const plan = generateMockPlan({ ...base, allergies: ['fish'] });
    const names = plan.days.flatMap((d) => d.meals.map((m) => m.name));
    expect(names).not.toContain('Tuna Rice Bowl');
    expect(names).not.toContain('Baked Salmon & Greens');
  });

  it('only includes vegan-compatible recipes for a vegan diet', () => {
    const plan = generateMockPlan({ ...base, diet: 'vegan' });
    const names = plan.days.flatMap((d) => d.meals.map((m) => m.name));
    expect(names).not.toContain('Veggie Egg Scramble'); // contains egg
    expect(names).not.toContain('Chicken Veg Stir-Fry');
  });

  it('applies cost-saving swaps when over a tight budget', () => {
    const tight = generateMockPlan({ ...base, budget: 1, days: 1, servings: 1 });
    expect(tight.estimatedTotal).toBeLessThan(generateMockPlan({ ...base, budget: 1000, days: 1, servings: 1 }).estimatedTotal);
    expect(tight.notes.some((n) => n.toLowerCase().includes('swap'))).toBe(true);
  });

  it('sets withinBudget correctly', () => {
    expect(generateMockPlan({ ...base, budget: 1000 }).withinBudget).toBe(true);
  });
});
