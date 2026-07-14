// ── StatusBadge ──────────────────────────────────────────────
// Shared component: renders a colored pill for any order status.
import { STATUS_COLORS } from '../../lib/constants.js';

export default function StatusBadge({ status }) {
  const c = STATUS_COLORS[status] ?? { bg: 'bg-slate-100 dark:bg-slate-800', text: 'text-slate-600 dark:text-slate-300', border: 'border-slate-200 dark:border-slate-700', dot: 'bg-slate-400 dark:bg-slate-500' };
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${c.bg} ${c.text} ${c.border}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${c.dot}`} />
      {status.charAt(0) + status.slice(1).toLowerCase()}
    </span>
  );
}
