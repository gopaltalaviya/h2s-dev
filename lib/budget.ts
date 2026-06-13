import type { DayPlan, Ingredient } from '@/lib/schema';

/**
 * Pure budget math + feasibility logic. No I/O, no randomness — fully
 * deterministic so it can be exhaustively unit-tested. The down-scaling
 * (swapping to cheaper ingredients) lives in the mock engine where the
 * cost-of-alternatives data exists; this module owns the numeric verdict.
 */

/** Round to cents to avoid floating-point noise in totals/UI. */
export function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function sumIngredientCosts(ingredients: readonly Ingredient[]): number {
  return roundMoney(ingredients.reduce((acc, ing) => acc + ing.estCost, 0));
}

/** Total estimated cost across every meal of every day. */
export function computeEstimatedTotal(days: readonly DayPlan[]): number {
  const total = days.reduce(
    (dayAcc, day) =>
      dayAcc + day.meals.reduce((mealAcc, meal) => mealAcc + sumIngredientCosts(meal.ingredients), 0),
    0,
  );
  return roundMoney(total);
}

export interface BudgetVerdict {
  withinBudget: boolean;
  notes: string[];
}

/**
 * Decide whether the plan fits the budget and produce human-friendly notes.
 * `dayCount` is used to phrase actionable advice when over budget.
 */
export function evaluateBudget(
  estimatedTotal: number,
  budget: number,
  dayCount: number,
): BudgetVerdict {
  const withinBudget = estimatedTotal <= budget;
  const notes: string[] = [];

  if (withinBudget) {
    const headroom = roundMoney(budget - estimatedTotal);
    notes.push(
      `Plan fits your budget with ${formatMoney(headroom)} to spare (estimated ${formatMoney(
        estimatedTotal,
      )} of ${formatMoney(budget)}).`,
    );
  } else {
    const over = roundMoney(estimatedTotal - budget);
    notes.push(
      `Plan is over budget by ${formatMoney(over)} (estimated ${formatMoney(
        estimatedTotal,
      )} vs ${formatMoney(budget)}).`,
    );
    if (dayCount > 1) {
      const perDay = roundMoney(estimatedTotal / dayCount);
      notes.push(
        `That is about ${formatMoney(perDay)}/day — reducing days or choosing cheaper proteins would help.`,
      );
    } else {
      notes.push('Consider cheaper proteins or fewer meals per day to fit the budget.');
    }
  }

  return { withinBudget, notes };
}

/** Minimal, locale-stable money formatting (generic currency unit). */
export function formatMoney(value: number): string {
  return `$${roundMoney(value).toFixed(2)}`;
}
