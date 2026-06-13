import { MealPlanSchema, type MealPlan } from '@/lib/schema';

/**
 * SSR-safe, typed localStorage helpers. All reads are validated so a stale or
 * tampered payload can never crash the UI — invalid data is dropped silently.
 */

const PLAN_KEY = 'cooking-todo:plan:v1';
const CHECKS_KEY = 'cooking-todo:checks:v1';

function hasWindow(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

export function savePlan(plan: MealPlan): void {
  if (!hasWindow()) return;
  try {
    window.localStorage.setItem(PLAN_KEY, JSON.stringify(plan));
  } catch {
    // Quota or serialization failure — non-fatal.
  }
}

export function loadPlan(): MealPlan | null {
  if (!hasWindow()) return null;
  try {
    const raw = window.localStorage.getItem(PLAN_KEY);
    if (!raw) return null;
    const parsed = MealPlanSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export function clearPlan(): void {
  if (!hasWindow()) return;
  try {
    window.localStorage.removeItem(PLAN_KEY);
    window.localStorage.removeItem(CHECKS_KEY);
  } catch {
    // ignore
  }
}

/** Persist the set of checked-off todo/grocery item keys. */
export function saveChecks(checks: Record<string, boolean>): void {
  if (!hasWindow()) return;
  try {
    window.localStorage.setItem(CHECKS_KEY, JSON.stringify(checks));
  } catch {
    // ignore
  }
}

export function loadChecks(): Record<string, boolean> {
  if (!hasWindow()) return {};
  try {
    const raw = window.localStorage.getItem(CHECKS_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      // Coerce to a clean Record<string, boolean>.
      const out: Record<string, boolean> = {};
      for (const [k, v] of Object.entries(parsed as Record<string, unknown>)) {
        if (typeof v === 'boolean') out[k] = v;
      }
      return out;
    }
    return {};
  } catch {
    return {};
  }
}
