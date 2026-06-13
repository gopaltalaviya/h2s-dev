'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import type { GenerateRequest, MealPlan } from '@/lib/schema';
import { MealPlanSchema } from '@/lib/schema';
import { PreferencesForm } from '@/components/PreferencesForm';
import { MealPlan as MealPlanView } from '@/components/MealPlan';
import { GroceryList } from '@/components/GroceryList';
import { BudgetBadge } from '@/components/BudgetBadge';
import { clearPlan, loadChecks, loadPlan, savePlan, saveChecks } from '@/lib/storage';

export default function HomePage() {
  const [plan, setPlan] = useState<MealPlan | null>(null);
  const [checks, setChecks] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Restore persisted plan + checks on mount (client-only).
  useEffect(() => {
    setPlan(loadPlan());
    setChecks(loadChecks());
  }, []);

  const handleSubmit = useCallback(async (req: GenerateRequest) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(req),
      });
      if (!res.ok) {
        const body: unknown = await res.json().catch(() => null);
        const message =
          body && typeof body === 'object' && 'error' in body && typeof body.error === 'string'
            ? body.error
            : 'Something went wrong. Please try again.';
        throw new Error(message);
      }
      const parsed = MealPlanSchema.safeParse(await res.json());
      if (!parsed.success) throw new Error('Received an unexpected response from the server.');
      setPlan(parsed.data);
      setChecks({});
      savePlan(parsed.data);
      saveChecks({});
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unexpected error.');
    } finally {
      setLoading(false);
    }
  }, []);

  const toggle = useCallback((key: string) => {
    setChecks((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      saveChecks(next);
      return next;
    });
  }, []);

  const handleClear = useCallback(() => {
    clearPlan();
    setPlan(null);
    setChecks({});
  }, []);

  const status = useMemo(() => {
    if (loading) return 'Generating your plan…';
    if (error) return error;
    if (plan) return `Plan ready (${plan.source === 'ai' ? 'AI-generated' : 'built-in engine'}).`;
    return '';
  }, [loading, error, plan]);

  return (
    <main id="main" className="mx-auto max-w-5xl px-4 py-8">
      <header className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Cooking To-Do AI</h1>
        <p className="mt-2 text-gray-600 dark:text-gray-400">
          Generate a personalized cooking to-do list — breakfast, lunch &amp; dinner, a consolidated grocery
          list, ingredient substitutions, and budget-aware suggestions.
        </p>
      </header>

      <section aria-labelledby="prefs-heading" className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
        <h2 id="prefs-heading" className="mb-4 text-xl font-semibold">
          Your preferences
        </h2>
        <PreferencesForm onSubmit={handleSubmit} loading={loading} />
      </section>

      {/* Live region announces status changes to screen readers. */}
      <p role="status" aria-live="polite" className="mt-4 min-h-[1.5rem] text-sm text-gray-700 dark:text-gray-300">
        {status}
      </p>

      {plan && (
        <section aria-labelledby="results-heading" className="mt-6 space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="results-heading" className="text-xl font-semibold">
              Your cooking plan
            </h2>
            <div className="flex items-center gap-3">
              <BudgetBadge
                withinBudget={plan.withinBudget}
                estimatedTotal={plan.estimatedTotal}
                budget={plan.budget}
              />
              <button
                type="button"
                onClick={handleClear}
                className="rounded-md border border-gray-300 px-3 py-1.5 text-sm font-medium hover:bg-gray-100 focus-visible:ring-2 focus-visible:ring-brand-600 dark:border-gray-700 dark:hover:bg-gray-800"
              >
                Clear
              </button>
            </div>
          </div>

          {plan.notes.length > 0 && (
            <ul className="space-y-1 rounded-lg bg-amber-50 p-4 text-sm text-amber-900 dark:bg-amber-900/30 dark:text-amber-100">
              {plan.notes.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
          )}

          <MealPlanView days={plan.days} checks={checks} onToggle={toggle} />
          <GroceryList items={plan.grocery} checks={checks} onToggle={toggle} />
        </section>
      )}
    </main>
  );
}
