'use client';

import { useId, useState } from 'react';
import {
  DIETS,
  GenerateRequestSchema,
  MEAL_SLOTS,
  type Diet,
  type GenerateRequest,
  type MealSlot,
} from '@/lib/schema';

const SLOT_LABEL: Record<MealSlot, string> = {
  breakfast: 'Breakfast',
  lunch: 'Lunch',
  dinner: 'Dinner',
};

const DIET_LABEL: Record<Diet, string> = {
  none: 'No restriction',
  vegetarian: 'Vegetarian',
  vegan: 'Vegan',
  pescatarian: 'Pescatarian',
};

/**
 * Accessible preferences form. Validates with the shared zod schema before
 * submitting, surfaces a single error region via aria-live, and associates
 * each control with a label. Disabled while a request is in flight.
 */
export function PreferencesForm({
  onSubmit,
  loading,
}: {
  onSubmit: (req: GenerateRequest) => void;
  loading: boolean;
}) {
  const ids = {
    days: useId(),
    servings: useId(),
    budget: useId(),
    diet: useId(),
    allergies: useId(),
    error: useId(),
  };

  const [days, setDays] = useState(3);
  const [servings, setServings] = useState(2);
  const [budget, setBudget] = useState(40);
  const [diet, setDiet] = useState<Diet>('none');
  const [allergies, setAllergies] = useState('');
  const [meals, setMeals] = useState<MealSlot[]>([...MEAL_SLOTS]);
  const [error, setError] = useState<string | null>(null);

  function toggleMeal(slot: MealSlot) {
    setMeals((prev) => (prev.includes(slot) ? prev.filter((s) => s !== slot) : [...prev, slot]));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const candidate = {
      days,
      servings,
      budget,
      diet,
      allergies: allergies
        .split(',')
        .map((a) => a.trim())
        .filter(Boolean),
      mealsPerDay: meals,
    };
    const parsed = GenerateRequestSchema.safeParse(candidate);
    if (!parsed.success) {
      const first = parsed.error.issues[0];
      setError(first ? `${first.path.join('.') || 'form'}: ${first.message}` : 'Please check your inputs.');
      return;
    }
    setError(null);
    onSubmit(parsed.data);
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor={ids.days} className="block text-sm font-medium">
            Days (1–7)
          </label>
          <input
            id={ids.days}
            type="number"
            min={1}
            max={7}
            value={days}
            onChange={(e) => setDays(Number(e.target.value))}
            className="mt-1 w-full rounded border border-gray-300 px-3 py-2 focus-visible:ring-2 focus-visible:ring-brand-600 dark:border-gray-700 dark:bg-gray-900"
          />
        </div>
        <div>
          <label htmlFor={ids.servings} className="block text-sm font-medium">
            Servings (1–12)
          </label>
          <input
            id={ids.servings}
            type="number"
            min={1}
            max={12}
            value={servings}
            onChange={(e) => setServings(Number(e.target.value))}
            className="mt-1 w-full rounded border border-gray-300 px-3 py-2 focus-visible:ring-2 focus-visible:ring-brand-600 dark:border-gray-700 dark:bg-gray-900"
          />
        </div>
        <div>
          <label htmlFor={ids.budget} className="block text-sm font-medium">
            Total budget ($)
          </label>
          <input
            id={ids.budget}
            type="number"
            min={1}
            step="0.01"
            value={budget}
            onChange={(e) => setBudget(Number(e.target.value))}
            className="mt-1 w-full rounded border border-gray-300 px-3 py-2 focus-visible:ring-2 focus-visible:ring-brand-600 dark:border-gray-700 dark:bg-gray-900"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={ids.diet} className="block text-sm font-medium">
            Diet
          </label>
          <select
            id={ids.diet}
            value={diet}
            onChange={(e) => setDiet(e.target.value as Diet)}
            className="mt-1 w-full rounded border border-gray-300 px-3 py-2 focus-visible:ring-2 focus-visible:ring-brand-600 dark:border-gray-700 dark:bg-gray-900"
          >
            {DIETS.map((d) => (
              <option key={d} value={d}>
                {DIET_LABEL[d]}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor={ids.allergies} className="block text-sm font-medium">
            Allergies / avoid (comma-separated)
          </label>
          <input
            id={ids.allergies}
            type="text"
            value={allergies}
            placeholder="e.g. gluten, soy"
            onChange={(e) => setAllergies(e.target.value)}
            className="mt-1 w-full rounded border border-gray-300 px-3 py-2 focus-visible:ring-2 focus-visible:ring-brand-600 dark:border-gray-700 dark:bg-gray-900"
          />
        </div>
      </div>

      <fieldset>
        <legend className="text-sm font-medium">Meals per day</legend>
        <div className="mt-2 flex flex-wrap gap-4">
          {MEAL_SLOTS.map((slot) => (
            <label key={slot} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={meals.includes(slot)}
                onChange={() => toggleMeal(slot)}
                className="h-4 w-4 rounded border-gray-300 text-brand-600 focus-visible:ring-2 focus-visible:ring-brand-600"
              />
              {SLOT_LABEL[slot]}
            </label>
          ))}
        </div>
      </fieldset>

      {error && (
        <p id={ids.error} role="alert" className="text-sm font-medium text-red-700 dark:text-red-300">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        aria-describedby={error ? ids.error : undefined}
        className="rounded-md bg-brand-600 px-5 py-2.5 font-semibold text-white hover:bg-brand-700 focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? 'Generating…' : 'Generate plan'}
      </button>
    </form>
  );
}
