// ── MovementTable ─────────────────────────────────────────────
// Phase 7 redesign — light design system.

const TYPE_META = {
  OPENING_STOCK: { label: 'Opening Stock', classes: 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-500/10 dark:text-indigo-400 dark:border-indigo-500/20' },
  STOCK_IN:      { label: 'Stock In',      classes: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20' },
  STOCK_OUT:     { label: 'Stock Out',     classes: 'bg-red-50 text-red-700 border-red-200 dark:bg-red-500/10 dark:text-red-400 dark:border-red-500/20' },
  ADJUSTMENT:    { label: 'Adjustment',    classes: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20' },
};

function formatDateTime(iso) {
  return new Date(iso).toLocaleString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit', hour12: true,
  });
}

export default function MovementTable({ movements, activeFilter, onFilterChange }) {
  return (
    <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden transition-colors">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4 border-b border-slate-100 dark:border-slate-700/50">
        <div>
          <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200">Stock Movement History</h3>
          <p className="text-xs text-slate-400 mt-0.5">Audit ledger of all stock changes.</p>
        </div>
        <div className="flex items-center gap-2">
          <label htmlFor="movement-type-filter" className="text-xs text-slate-500 dark:text-slate-400">Filter:</label>
          <select
            id="movement-type-filter"
            value={activeFilter}
            onChange={(e) => onFilterChange(e.target.value)}
            className="px-3 py-1.5 text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors"
          >
            <option value="ALL">All Movements</option>
            <option value="OPENING_STOCK">Opening Stock</option>
            <option value="STOCK_IN">Stock In</option>
            <option value="STOCK_OUT">Stock Out</option>
            <option value="ADJUSTMENT">Adjustment</option>
          </select>
        </div>
      </div>

      {movements.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-14 text-center">
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400">No movements found</p>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Movements appear here as you adjust stock.</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-700/50 text-xs font-medium text-slate-400 dark:text-slate-500 uppercase tracking-wide bg-slate-50/50 dark:bg-slate-800/50">
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">SKU</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3 text-right">Qty</th>
                <th className="px-4 py-3 text-right">Prev</th>
                <th className="px-4 py-3 text-right">New</th>
                <th className="px-4 py-3">Note</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 dark:divide-slate-700/50">
              {movements.map((m) => {
                const meta = TYPE_META[m.type] ?? { label: m.type, classes: 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-700 dark:text-slate-300 dark:border-slate-600' };
                return (
                  <tr key={m.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
                    <td className="px-4 py-3 text-slate-500 dark:text-slate-400 whitespace-nowrap text-xs">{formatDateTime(m.createdAt)}</td>
                    <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">{m.product?.name || 'Unknown'}</td>
                    <td className="px-4 py-3 font-mono text-xs text-indigo-600 dark:text-indigo-400 whitespace-nowrap">{m.product?.sku || '—'}</td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${meta.classes}`}>{meta.label}</span>
                    </td>
                    <td className={`px-4 py-3 text-right font-semibold whitespace-nowrap ${m.quantity > 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-700 dark:text-red-400'}`}>
                      {m.quantity > 0 ? `+${m.quantity}` : m.quantity}
                    </td>
                    <td className="px-4 py-3 text-slate-400 dark:text-slate-500 text-right whitespace-nowrap">{m.previousStock}</td>
                    <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-100 text-right whitespace-nowrap">{m.newStock}</td>
                    <td className="px-4 py-3 text-slate-400 dark:text-slate-500 max-w-[160px] truncate text-xs" title={m.note || ''}>{m.note || <span className="italic">—</span>}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
