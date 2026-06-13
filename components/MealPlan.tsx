import type { DayPlan, Meal } from '@/lib/schema';
import { formatMoney, sumIngredientCosts } from '@/lib/budget';
import { Substitutions } from '@/components/Substitutions';

const SLOT_LABEL: Record<Meal['slot'], string> = {
  breakfast: 'Breakfast',
  lunch: 'Lunch',
  dinner: 'Dinner',
};

const SLOT_ORDER: Record<Meal['slot'], number> = { breakfast: 0, lunch: 1, dinner: 2 };

/**
 * Renders the day-by-day plan. Each cooking step is a real checkbox so the
 * whole list is keyboard-operable and screen-reader friendly. Check state is
 * owned by the parent (and persisted) via `checks` / `onToggle`.
 */
export function MealPlan({
  days,
  checks,
  onToggle,
}: {
  days: DayPlan[];
  checks: Record<string, boolean>;
  onToggle: (key: string) => void;
}) {
  return (
    <div className="space-y-8">
      {days.map((day) => (
        <section key={day.day} aria-labelledby={`day-${day.day}`}>
          <h3 id={`day-${day.day}`} className="text-lg font-bold">
            Day {day.day}
          </h3>
          <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[...day.meals]
              .sort((a, b) => SLOT_ORDER[a.slot] - SLOT_ORDER[b.slot])
              .map((meal) => (
                <article
                  key={`${day.day}-${meal.slot}`}
                  className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900"
                >
                  <header className="flex items-baseline justify-between gap-2">
                    <h4 className="font-semibold">
                      <span className="text-xs uppercase tracking-wide text-brand-600">
                        {SLOT_LABEL[meal.slot]}
                      </span>
                      <br />
                      {meal.name}
                    </h4>
                    <span className="shrink-0 text-sm text-gray-500">
                      {formatMoney(sumIngredientCosts(meal.ingredients))}
                    </span>
                  </header>

                  <fieldset className="mt-3">
                    <legend className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                      Steps
                    </legend>
                    <ul className="mt-1 space-y-1">
                      {meal.todos.map((todo, i) => {
                        const key = `todo:${day.day}:${meal.slot}:${i}`;
                        return (
                          <li key={key}>
                            <label className="flex items-start gap-2 text-sm">
                              <input
                                type="checkbox"
                                className="mt-0.5 h-4 w-4 rounded border-gray-300 text-brand-600 focus-visible:ring-2 focus-visible:ring-brand-600"
                                checked={Boolean(checks[key])}
                                onChange={() => onToggle(key)}
                              />
                              <span className={checks[key] ? 'text-gray-400 line-through' : ''}>{todo}</span>
                            </label>
                          </li>
                        );
                      })}
                    </ul>
                  </fieldset>

                  <details className="mt-3 text-sm">
                    <summary className="cursor-pointer font-semibold text-gray-700 dark:text-gray-300">
                      Ingredients ({meal.ingredients.length})
                    </summary>
                    <ul className="mt-1 space-y-0.5 text-gray-600 dark:text-gray-400">
                      {meal.ingredients.map((ing) => (
                        <li key={ing.name} className="flex justify-between gap-2">
                          <span>
                            {ing.qty} {ing.unit} {ing.name}
                          </span>
                          <span>{formatMoney(ing.estCost)}</span>
                        </li>
                      ))}
                    </ul>
                  </details>

                  <Substitutions items={meal.substitutions} />
                </article>
              ))}
          </div>
        </section>
      ))}
    </div>
  );
}
