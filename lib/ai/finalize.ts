import {
  MealPlanSchema,
  type DayPlan,
  type GenerateRequest,
  type MealPlan,
} from '@/lib/schema';
import { buildGroceryList } from '@/lib/grocery';
import { computeEstimatedTotal, evaluateBudget } from '@/lib/budget';

/**
 * Shared finishing step for BOTH engines (mock + AI): given the day-by-day
 * meals, compute the consolidated grocery list, the estimated total, the
 * budget verdict, and return a fully schema-validated MealPlan. Centralizing
 * this guarantees the AI and mock outputs are identical in shape and that the
 * budget numbers are computed the same way regardless of source.
 */
export function finalizePlan(
  days: DayPlan[],
  req: GenerateRequest,
  source: MealPlan['source'],
  extraNotes: string[] = [],
): MealPlan {
  const grocery = buildGroceryList(days);
  const estimatedTotal = computeEstimatedTotal(days);
  const { withinBudget, notes } = evaluateBudget(estimatedTotal, req.budget, req.days);

  const plan: MealPlan = {
    days,
    grocery,
    estimatedTotal,
    budget: req.budget,
    withinBudget,
    source,
    notes: [...extraNotes, ...notes].slice(0, 10),
  };

  // Validate before returning — a programming error here should fail loudly
  // server-side rather than ship malformed data to the client.
  return MealPlanSchema.parse(plan);
}
