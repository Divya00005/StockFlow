// ── StockBadge ────────────────────────────────────────────────
// Colour-coded stock status badge — Phase 7 light design.
// Rules: 0 = Out of Stock, ≤ threshold = Low Stock, else = In Stock.

export default function StockBadge({ stock, lowStockThreshold }) {
  let label, classes;

  if (stock === 0) {
    label = 'Out of Stock';
    classes = 'bg-red-50 text-red-700 border-red-200 dark:bg-red-500/10 dark:text-red-400 dark:border-red-500/20';
  } else if (stock <= lowStockThreshold) {
    label = 'Low Stock';
    classes = 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20';
  } else {
    label = 'In Stock';
    classes = 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20';
  }

  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${classes}`}>
      {label}
    </span>
  );
}
