import { describe, expect, it } from 'vitest';
import { buildGroceryList } from '@/lib/grocery';
import type { DayPlan } from '@/lib/schema';

const days: DayPlan[] = [
  {
    day: 1,
    meals: [
      {
        slot: 'breakfast',
        name: 'M1',
        todos: ['s'],
        ingredients: [
          { name: 'Rice', qty: 0.5, unit: 'cup', estCost: 0.25 },
          { name: 'Onion', qty: 1, unit: 'each', estCost: 0.2 },
        ],
        substitutions: [],
      },
    ],
  },
  {
    day: 2,
    meals: [
      {
        slot: 'dinner',
        name: 'M2',
        todos: ['s'],
        ingredients: [
          { name: 'rice', qty: 0.5, unit: 'CUP', estCost: 0.25 }, // case-insensitive merge
          { name: 'Tomato', qty: 2, unit: 'each', estCost: 0.7 },
        ],
        substitutions: [],
      },
    ],
  },
];

describe('buildGroceryList', () => {
  it('merges items by name+unit case-insensitively and sums qty/cost', () => {
    const list = buildGroceryList(days);
    const rice = list.find((i) => i.name.toLowerCase() === 'rice');
    expect(rice).toBeDefined();
    expect(rice!.qty).toBe(1); // 0.5 + 0.5
    expect(rice!.estCost).toBe(0.5);
  });

  it('returns items sorted alphabetically', () => {
    const names = buildGroceryList(days).map((i) => i.name.toLowerCase());
    expect(names).toEqual([...names].sort());
  });

  it('keeps distinct ingredients separate', () => {
    const list = buildGroceryList(days);
    expect(list.map((i) => i.name.toLowerCase())).toContain('onion');
    expect(list.map((i) => i.name.toLowerCase())).toContain('tomato');
  });

  it('handles empty plan', () => {
    expect(buildGroceryList([])).toEqual([]);
  });
});
