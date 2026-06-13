import type { GroceryItem } from '@/lib/schema';
import { formatMoney } from '@/lib/budget';

/** Consolidated, checkable grocery list. */
export function GroceryList({
  items,
  checks,
  onToggle,
}: {
  items: GroceryItem[];
  checks: Record<string, boolean>;
  onToggle: (key: string) => void;
}) {
  if (items.length === 0) return null;
  return (
    <section aria-labelledby="grocery-heading">
      <h3 id="grocery-heading" className="text-lg font-bold">
        Grocery list
      </h3>
      <ul className="mt-3 divide-y divide-gray-200 rounded-lg border border-gray-200 bg-white dark:divide-gray-800 dark:border-gray-800 dark:bg-gray-900">
        {items.map((item) => {
          const key = `grocery:${item.name}:${item.unit}`;
          return (
            <li key={key}>
              <label className="flex cursor-pointer items-center justify-between gap-3 px-4 py-2 text-sm">
                <span className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    className="h-4 w-4 rounded border-gray-300 text-brand-600 focus-visible:ring-2 focus-visible:ring-brand-600"
                    checked={Boolean(checks[key])}
                    onChange={() => onToggle(key)}
                  />
                  <span className={checks[key] ? 'text-gray-400 line-through' : ''}>
                    {item.qty} {item.unit} {item.name}
                  </span>
                </span>
                <span className="text-gray-500">{formatMoney(item.estCost)}</span>
              </label>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
