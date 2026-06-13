import { describe, expect, it } from 'vitest';
import { GenerateRequestSchema } from '@/lib/schema';

const valid = {
  days: 3,
  servings: 2,
  budget: 40,
  diet: 'vegan',
  allergies: ['gluten'],
  mealsPerDay: ['breakfast', 'dinner'],
};

describe('GenerateRequestSchema', () => {
  it('accepts a valid request', () => {
    expect(GenerateRequestSchema.safeParse(valid).success).toBe(true);
  });

  it('defaults allergies to empty array', () => {
    const { allergies, ...rest } = valid;
    void allergies;
    const parsed = GenerateRequestSchema.parse(rest);
    expect(parsed.allergies).toEqual([]);
  });

  it('rejects out-of-range days', () => {
    expect(GenerateRequestSchema.safeParse({ ...valid, days: 0 }).success).toBe(false);
    expect(GenerateRequestSchema.safeParse({ ...valid, days: 8 }).success).toBe(false);
  });

  it('rejects non-positive budget', () => {
    expect(GenerateRequestSchema.safeParse({ ...valid, budget: 0 }).success).toBe(false);
  });

  it('rejects invalid diet', () => {
    expect(GenerateRequestSchema.safeParse({ ...valid, diet: 'carnivore' }).success).toBe(false);
  });

  it('rejects empty mealsPerDay', () => {
    expect(GenerateRequestSchema.safeParse({ ...valid, mealsPerDay: [] }).success).toBe(false);
  });

  it('rejects unknown keys (strict)', () => {
    expect(GenerateRequestSchema.safeParse({ ...valid, hacker: true }).success).toBe(false);
  });
});
