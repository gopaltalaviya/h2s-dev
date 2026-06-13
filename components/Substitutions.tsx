import type { Substitution } from '@/lib/schema';

/** Ingredient substitution suggestions for a meal. */
export function Substitutions({ items }: { items: Substitution[] }) {
  if (items.length === 0) return null;
  return (
    <div className="mt-2">
      <h5 className="text-sm font-semibold text-gray-700 dark:text-gray-300">Substitutions</h5>
      <ul className="mt-1 space-y-1 text-sm text-gray-600 dark:text-gray-400">
        {items.map((s) => (
          <li key={`${s.ingredient}-${s.swap}`}>
            <span className="font-medium">{s.ingredient}</span> → {s.swap}{' '}
            <span className="italic">({s.reason})</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
