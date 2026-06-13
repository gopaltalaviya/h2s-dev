import type { DayPlan, GroceryItem } from '@/lib/schema';
import { roundMoney } from '@/lib/budget';

/**
 * Aggregate every ingredient across the whole plan into a consolidated
 * grocery list. Items are merged by (name, unit); quantities and costs are
 * summed. O(n) over total ingredients via a Map.
 */
export function buildGroceryList(days: readonly DayPlan[]): GroceryItem[] {
  const byKey = new Map<string, GroceryItem>();

  for (const day of days) {
    for (const meal of day.meals) {
      for (const ing of meal.ingredients) {
        const key = `${ing.name.toLowerCase()}|${ing.unit.toLowerCase()}`;
        const existing = byKey.get(key);
        if (existing) {
          existing.qty = roundMoney(existing.qty + ing.qty);
          existing.estCost = roundMoney(existing.estCost + ing.estCost);
        } else {
          byKey.set(key, {
            name: ing.name,
            qty: roundMoney(ing.qty),
            unit: ing.unit,
            estCost: roundMoney(ing.estCost),
          });
        }
      }
    }
  }

  // Stable alphabetical order for predictable rendering and tests.
  return [...byKey.values()].sort((a, b) => a.name.localeCompare(b.name));
}
