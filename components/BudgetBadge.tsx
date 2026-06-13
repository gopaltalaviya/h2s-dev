import { formatMoney } from '@/lib/budget';

/**
 * Budget feasibility indicator. Meaning is conveyed by text + icon (not color
 * alone) to satisfy WCAG 1.4.1.
 */
export function BudgetBadge({
  withinBudget,
  estimatedTotal,
  budget,
}: {
  withinBudget: boolean;
  estimatedTotal: number;
  budget: number;
}) {
  return (
    <span
      className={[
        'inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-semibold',
        withinBudget
          ? 'bg-green-100 text-green-900 dark:bg-green-900/40 dark:text-green-100'
          : 'bg-red-100 text-red-900 dark:bg-red-900/40 dark:text-red-100',
      ].join(' ')}
    >
      <span aria-hidden="true">{withinBudget ? '✓' : '!'}</span>
      <span>
        {withinBudget ? 'Within budget' : 'Over budget'}: {formatMoney(estimatedTotal)} / {formatMoney(budget)}
      </span>
    </span>
  );
}
