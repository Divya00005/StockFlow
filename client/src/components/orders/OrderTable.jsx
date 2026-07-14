// ── OrderTable ────────────────────────────────────────────────
// Phase 7 redesign — light design system.
import { Link } from 'react-router-dom';
import StatusBadge from '../ui/StatusBadge.jsx';
import { formatCurrency } from '../../lib/constants.js';

export default function OrderTable({ orders }) {
  if (orders.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="w-12 h-12 bg-slate-100 dark:bg-slate-800 rounded-xl flex items-center justify-center mb-3 transition-colors">
          <span className="text-2xl">📋</span>
        </div>
        <p className="text-sm font-medium text-slate-700 dark:text-slate-300">No orders found</p>
        <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Create your first order using the button above.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm text-left">
        <thead>
          <tr className="border-b border-slate-100 dark:border-slate-700/50 text-xs font-medium text-slate-400 dark:text-slate-500 uppercase tracking-wide bg-slate-50/50 dark:bg-slate-800/50">
            <th className="px-4 py-3">Order #</th>
            <th className="px-4 py-3">Customer</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3 text-right">Items</th>
            <th className="px-4 py-3 text-right">Subtotal</th>
            <th className="px-4 py-3">Date</th>
            <th className="px-4 py-3 text-right"></th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-50 dark:divide-slate-700/50">
          {orders.map((order) => (
            <tr key={order.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
              <td className="px-4 py-3 font-mono text-xs text-indigo-600 dark:text-indigo-400 whitespace-nowrap">{order.orderNumber}</td>
              <td className="px-4 py-3 whitespace-nowrap">
                <div className="font-medium text-slate-900 dark:text-slate-100">{order.customerName}</div>
                {order.customerEmail && <div className="text-xs text-slate-400 dark:text-slate-500">{order.customerEmail}</div>}
              </td>
              <td className="px-4 py-3 whitespace-nowrap"><StatusBadge status={order.status} /></td>
              <td className="px-4 py-3 text-right text-slate-500 dark:text-slate-400 whitespace-nowrap">{order.itemsCount ?? order.items?.length ?? '—'}</td>
              <td className="px-4 py-3 text-right font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">{formatCurrency(order.subtotal)}</td>
              <td className="px-4 py-3 text-slate-400 dark:text-slate-500 text-xs whitespace-nowrap">
                {new Date(order.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
              </td>
              <td className="px-4 py-3 whitespace-nowrap text-right">
                <Link
                  to={`/orders/${order.id}`}
                  className="px-3 py-1 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 bg-indigo-50 dark:bg-indigo-500/10 hover:bg-indigo-100 dark:hover:bg-indigo-500/20 border border-indigo-200 dark:border-indigo-500/20 rounded-md transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-indigo-500"
                >
                  View
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
