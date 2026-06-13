import { describe, expect, it } from 'vitest';
import {
  computeEstimatedTotal,
  evaluateBudget,
  formatMoney,
  roundMoney,
  sumIngredientCosts,
} from '@/lib/budget';
import type { DayPlan } from '@/lib/schema';

const sampleDays: DayPlan[] = [
  {
    day: 1,
    meals: [
      {
        slot: 'breakfast',
        name: 'Test',
        todos: ['step'],
        ingredients: [
          { name: 'A', qty: 1, unit: 'cup', estCost: 1.005 },
          { name: 'B', qty: 1, unit: 'cup', estCost: 2 },
        ],
        substitutions: [],
      },
    ],
  },
];

describe('roundMoney', () => {
  it('rounds to cents', () => {
    expect(roundMoney(1.005)).toBe(1.01);
    expect(roundMoney(2.004)).toBe(2);
  });
});

describe('sumIngredientCosts', () => {
  it('sums and rounds', () => {
    expect(sumIngredientCosts(sampleDays[0]!.meals[0]!.ingredients)).toBe(3.01);
  });
});

describe('computeEstimatedTotal', () => {
  it('totals all meals across days', () => {
    expect(computeEstimatedTotal(sampleDays)).toBe(3.01);
  });
  it('handles empty', () => {
    expect(computeEstimatedTotal([])).toBe(0);
  });
});

describe('evaluateBudget', () => {
  it('reports within budget with headroom', () => {
    const v = evaluateBudget(30, 40, 3);
    expect(v.withinBudget).toBe(true);
    expect(v.notes[0]).toContain('to spare');
  });

  it('treats exact match as within budget', () => {
    expect(evaluateBudget(40, 40, 1).withinBudget).toBe(true);
  });

  it('reports over budget with overage and per-day advice', () => {
    const v = evaluateBudget(60, 40, 3);
    expect(v.withinBudget).toBe(false);
    expect(v.notes[0]).toContain('over budget by $20.00');
    expect(v.notes.some((n) => n.includes('/day'))).toBe(true);
  });

  it('gives single-day advice when dayCount is 1', () => {
    const v = evaluateBudget(60, 40, 1);
    expect(v.withinBudget).toBe(false);
    expect(v.notes.some((n) => n.includes('fewer meals'))).toBe(true);
  });
});

describe('formatMoney', () => {
  it('formats to two decimals', () => {
    expect(formatMoney(3)).toBe('$3.00');
    expect(formatMoney(3.1)).toBe('$3.10');
  });
});
