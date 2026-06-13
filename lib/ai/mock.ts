import {
  type DayPlan,
  type GenerateRequest,
  type Ingredient,
  type Meal,
  type MealPlan,
  type MealSlot,
  type Substitution,
} from '@/lib/schema';
import { RECIPES, type Recipe, type RecipeIngredient } from '@/data/recipes';
import { roundMoney } from '@/lib/budget';
import { finalizePlan } from '@/lib/ai/finalize';

/**
 * Deterministic, offline meal-plan generator. Same input always yields the
 * same output (no randomness) so it is trivially testable and serves as a
 * reliable fallback when no ANTHROPIC_API_KEY is configured.
 *
 * It respects diet + allergies, scales quantities/cost by servings, and
 * applies greedy budget down-scaling (swapping costly ingredients for their
 * cheaper substitutions) when the plan exceeds the budget.
 */

function recipeMatches(recipe: Recipe, req: GenerateRequest): boolean {
  if (!recipe.diets.includes(req.diet)) return false;
  const allergyTerms = req.allergies.map((a) => a.toLowerCase());
  return !recipe.allergens.some((allergen) =>
    allergyTerms.some((term) => allergen.includes(term) || term.includes(allergen)),
  );
}

/** A meal placed on a specific day, before cost/swap decisions are rendered. */
interface Placement {
  day: number;
  recipe: Recipe;
}

/** Render a recipe ingredient into a schema Ingredient, applying a swap if chosen. */
function renderIngredient(
  ing: RecipeIngredient,
  servings: number,
  useSwap: boolean,
): Ingredient {
  if (useSwap && ing.substitution) {
    return {
      name: ing.substitution.swap,
      qty: roundMoney(ing.qty * servings),
      unit: ing.unit,
      estCost: roundMoney(ing.substitution.costPerServing * servings),
    };
  }
  return {
    name: ing.name,
    qty: roundMoney(ing.qty * servings),
    unit: ing.unit,
    estCost: roundMoney(ing.costPerServing * servings),
  };
}

function recipeSubstitutions(recipe: Recipe): Substitution[] {
  return recipe.ingredients
    .filter((ing): ing is RecipeIngredient & { substitution: NonNullable<RecipeIngredient['substitution']> } =>
      Boolean(ing.substitution),
    )
    .map((ing) => ({
      ingredient: ing.name,
      swap: ing.substitution.swap,
      reason: ing.substitution.reason,
    }));
}

function buildMeal(recipe: Recipe, servings: number, swaps: Set<string>): Meal {
  const ingredients = recipe.ingredients.map((ing) =>
    renderIngredient(ing, servings, swaps.has(ing.name)),
  );
  return {
    slot: recipe.slot,
    name: recipe.name,
    todos: recipe.todos,
    ingredients,
    substitutions: recipeSubstitutions(recipe),
  };
}

/** A candidate cost-saving swap, keyed so it can be toggled deterministically. */
interface SwapCandidate {
  placementIndex: number;
  ingredientName: string;
  savings: number;
}

export function generateMockPlan(req: GenerateRequest): MealPlan {
  // Group matching recipes by slot for deterministic rotation across days.
  const bySlot = new Map<MealSlot, Recipe[]>();
  for (const slot of req.mealsPerDay) {
    const matches = RECIPES.filter((r) => r.slot === slot && recipeMatches(r, req));
    bySlot.set(slot, matches);
  }

  const missingSlots = req.mealsPerDay.filter((s) => (bySlot.get(s)?.length ?? 0) === 0);

  // Build day-by-day placements, rotating recipes for variety.
  const placements: Placement[] = [];
  for (let day = 1; day <= req.days; day += 1) {
    for (const slot of req.mealsPerDay) {
      const options = bySlot.get(slot) ?? [];
      if (options.length === 0) continue;
      const recipe = options[(day - 1) % options.length]!;
      placements.push({ day, recipe });
    }
  }

  // Per-placement set of ingredient names to swap to their cheaper alternative.
  const swapsByPlacement: Array<Set<string>> = placements.map(() => new Set<string>());

  const renderDays = (): DayPlan[] => {
    const dayMap = new Map<number, Meal[]>();
    placements.forEach((p, idx) => {
      const meal = buildMeal(p.recipe, req.servings, swapsByPlacement[idx]!);
      const list = dayMap.get(p.day) ?? [];
      list.push(meal);
      dayMap.set(p.day, list);
    });
    return [...dayMap.entries()]
      .sort(([a], [b]) => a - b)
      .map(([day, meals]) => ({ day, meals }));
  };

  const totalOf = (days: DayPlan[]): number =>
    roundMoney(
      days.reduce(
        (acc, d) => acc + d.meals.reduce((m, meal) => m + meal.ingredients.reduce((i, ing) => i + ing.estCost, 0), 0),
        0,
      ),
    );

  // Greedy budget down-scaling: apply the biggest savings first.
  const extraNotes: string[] = [];
  let appliedSwaps = 0;
  if (totalOf(renderDays()) > req.budget) {
    const candidates: SwapCandidate[] = [];
    placements.forEach((p, idx) => {
      for (const ing of p.recipe.ingredients) {
        if (ing.substitution) {
          const savings = roundMoney((ing.costPerServing - ing.substitution.costPerServing) * req.servings);
          if (savings > 0) candidates.push({ placementIndex: idx, ingredientName: ing.name, savings });
        }
      }
    });
    candidates.sort((a, b) => b.savings - a.savings);

    for (const c of candidates) {
      if (totalOf(renderDays()) <= req.budget) break;
      swapsByPlacement[c.placementIndex]!.add(c.ingredientName);
      appliedSwaps += 1;
    }
    if (appliedSwaps > 0) {
      extraNotes.push(
        `Applied ${appliedSwaps} cost-saving ingredient ${appliedSwaps === 1 ? 'swap' : 'swaps'} to help fit your budget.`,
      );
    }
  }

  if (missingSlots.length > 0) {
    extraNotes.push(
      `No matching recipes for ${missingSlots.join(', ')} under your diet/allergy filters; those meals were skipped.`,
    );
  }

  const days = renderDays();
  return finalizePlan(days, req, 'mock', extraNotes);
}
