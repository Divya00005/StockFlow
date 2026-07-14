// ── OrderDetailPage ───────────────────────────────────────────
// Phase 7 redesign — inside AppLayout, light design system.
// Preserves all Phase 5 order detail, status workflow, and cancellation logic.

import { useState, useEffect, useCallback } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ChevronLeft, CheckCircle, Circle, XCircle } from 'lucide-react';
import api from '../api/axios.js';
import StatusBadge from '../components/ui/StatusBadge.jsx';
import { formatCurrency } from '../lib/constants.js';

const NEXT_ACTION_LABEL = {
  PLACED:    'Confirm Order',
  CONFIRMED: 'Mark as Picked',
  PICKED:    'Mark as Packed',
  PACKED:    'Mark as Shipped',
  SHIPPED:   'Mark as Delivered',
};
const NEXT_STATUS_VALUE = {
  PLACED: 'CONFIRMED', CONFIRMED: 'PICKED', PICKED: 'PACKED',
  PACKED: 'SHIPPED', SHIPPED: 'DELIVERED',
};
const WORKFLOW_STEPS = ['PLACED', 'CONFIRMED', 'PICKED', 'PACKED', 'SHIPPED', 'DELIVERED'];

export default function OrderDetailPage() {
  const { id: orderId } = useParams();
  const [order,         setOrder]         = useState(null);
  const [loading,       setLoading]       = useState(true);
  const [error,         setError]         = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError,   setActionError]   = useState('');

  const fetchOrder = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const res = await api.get(`/api/orders/${orderId}`);
      setOrder(res.data.order);
    } catch (err) {
      setError(err.response?.status === 404 ? 'Order not found.' : err.response?.data?.message || 'Failed to load order.');
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  useEffect(() => { fetchOrder(); }, [fetchOrder]);

  async function handleAdvanceStatus() {
    if (!order) return;
    const nextStatus = NEXT_STATUS_VALUE[order.status];
    if (!nextStatus) return;
    setActionLoading(true); setActionError('');
    try {
      const res = await api.patch(`/api/orders/${orderId}/status`, { status: nextStatus });
      setOrder(res.data.order);
    } catch (err) {
      setActionError(err.response?.data?.message || 'Failed to update status.');
    } finally { setActionLoading(false); }
  }

  async function handleCancel() {
    if (!order) return;
    if (!window.confirm(`Cancel order ${order.orderNumber}? Stock will be restored.`)) return;
    setActionLoading(true); setActionError('');
    try {
      const res = await api.post(`/api/orders/${orderId}/cancel`);
      setOrder(res.data.order);
    } catch (err) {
      setActionError(err.response?.data?.message || 'Failed to cancel order.');
    } finally { setActionLoading(false); }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-7 h-7 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="max-w-2xl">
        <Link to="/orders" className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 mb-4">
          <ChevronLeft size={14} /> Back to Orders
        </Link>
        <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
          <XCircle size={32} className="text-red-400 mx-auto mb-3" />
          <p className="text-slate-700">{error || 'Order not found.'}</p>
        </div>
      </div>
    );
  }

  const currentStepIndex = WORKFLOW_STEPS.indexOf(order.status);
  const isCancelled = order.status === 'CANCELLED';
  const isComplete  = order.status === 'DELIVERED';
  const canCancel   = !isCancelled && !isComplete;
  const canAdvance  = !isCancelled && !isComplete && Boolean(NEXT_STATUS_VALUE[order.status]);

  return (
    <div className="max-w-4xl space-y-5">
      {/* Back + header */}
      <div className="flex items-start gap-3">
        <Link to="/orders" className="mt-0.5 p-1.5 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors">
          <ChevronLeft size={18} />
        </Link>
        <div className="flex-1">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">{order.orderNumber}</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                Placed {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
              </p>
            </div>
            <StatusBadge status={order.status} />
          </div>
        </div>
      </div>

      {/* Action error */}
      {actionError && (
        <div className="px-3 py-2.5 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">{actionError}</div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* LEFT: Customer + Items + Summary */}
        <div className="lg:col-span-2 space-y-4">

          {/* Customer info */}
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-5 transition-colors">
            <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-3">Customer</h3>
            <div className="space-y-1">
              <p className="font-medium text-slate-900 dark:text-slate-100">{order.customerName}</p>
              {order.customerEmail && <p className="text-sm text-slate-500 dark:text-slate-400">{order.customerEmail}</p>}
              {order.customerPhone && <p className="text-sm text-slate-500 dark:text-slate-400">{order.customerPhone}</p>}
            </div>
          </div>

          {/* Order items */}
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden transition-colors">
            <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-700/50">
              <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200">Order Items</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-700/50 text-xs font-medium text-slate-400 dark:text-slate-500 uppercase tracking-wide bg-slate-50/50 dark:bg-slate-800/50">
                    <th className="px-5 py-3">Product</th>
                    <th className="px-5 py-3">SKU</th>
                    <th className="px-5 py-3 text-right">Unit Price</th>
                    <th className="px-5 py-3 text-right">Qty</th>
                    <th className="px-5 py-3 text-right">Line Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 dark:divide-slate-700/50">
                  {(order.items ?? []).map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
                      <td className="px-5 py-3 font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">{item.product?.name || item.productName || 'Unknown'}</td>
                      <td className="px-5 py-3 font-mono text-xs text-indigo-600 dark:text-indigo-400 whitespace-nowrap">{item.product?.sku || '—'}</td>
                      <td className="px-5 py-3 text-slate-500 dark:text-slate-400 text-right whitespace-nowrap">{formatCurrency(item.unitPrice)}</td>
                      <td className="px-5 py-3 text-slate-700 dark:text-slate-300 text-right whitespace-nowrap">{item.quantity}</td>
                      <td className="px-5 py-3 font-medium text-slate-900 dark:text-slate-100 text-right whitespace-nowrap">{formatCurrency(item.lineTotal)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="px-5 py-4 border-t border-slate-100 dark:border-slate-700/50 flex justify-end">
              <div className="text-right">
                <p className="text-xs text-slate-400">Order Subtotal</p>
                <p id="order-subtotal" className="text-2xl font-semibold text-slate-900 dark:text-slate-100 mt-0.5">{formatCurrency(order.subtotal)}</p>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT: Status timeline + Actions */}
        <div className="space-y-4">

          {/* Timeline */}
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-5 transition-colors">
            <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-4">Status Timeline</h3>

            {isCancelled ? (
              <div className="flex items-center gap-3 px-3 py-3 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-lg">
                <XCircle size={20} className="text-red-500 flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium text-red-700 dark:text-red-400">Order Cancelled</p>
                  <p className="text-xs text-red-500 mt-0.5">Stock has been restored.</p>
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                {WORKFLOW_STEPS.map((step, idx) => {
                  const isPast    = idx < currentStepIndex;
                  const isCurrent = idx === currentStepIndex;
                  const isFuture  = idx > currentStepIndex;
                  return (
                    <div key={step} className="flex items-center gap-3">
                      <div className="flex flex-col items-center">
                        {isPast    && <CheckCircle size={18} className="text-emerald-500" />}
                        {isCurrent && <div className="w-[18px] h-[18px] rounded-full border-2 border-indigo-500 bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center"><div className="w-2 h-2 rounded-full bg-indigo-500" /></div>}
                        {isFuture  && <Circle size={18} className="text-slate-300 dark:text-slate-600" />}
                        {idx < WORKFLOW_STEPS.length - 1 && (
                          <div className={`w-0.5 h-5 mt-1 ${isPast ? 'bg-emerald-300' : 'bg-slate-200 dark:bg-slate-700'}`} />
                        )}
                      </div>
                      <p className={`text-sm ${isCurrent ? 'font-semibold text-indigo-700 dark:text-indigo-400' : isPast ? 'text-slate-500 dark:text-slate-400' : 'text-slate-300 dark:text-slate-600'}`}>
                        {step.charAt(0) + step.slice(1).toLowerCase()}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Actions */}
          {(canAdvance || canCancel) && (
            <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-5 space-y-3 transition-colors">
              <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-1">Actions</h3>
              {canAdvance && (
                <button
                  id="advance-status-btn"
                  onClick={handleAdvanceStatus}
                  disabled={actionLoading}
                  className="w-full py-2 px-4 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed text-white text-sm font-medium rounded-lg transition-colors"
                >
                  {actionLoading ? 'Processing…' : NEXT_ACTION_LABEL[order.status]}
                </button>
              )}
              {canCancel && (
                <button
                  id="cancel-order-btn"
                  onClick={handleCancel}
                  disabled={actionLoading}
                  className="w-full py-2 px-4 border border-red-200 dark:border-red-500/20 bg-red-50 dark:bg-red-500/10 hover:bg-red-100 dark:hover:bg-red-500/20 disabled:opacity-60 disabled:cursor-not-allowed text-red-700 dark:text-red-400 text-sm font-medium rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                >
                  Cancel Order
                </button>
              )}
            </div>
          )}

          {isComplete && (
            <div className="bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 rounded-xl p-4 text-center">
              <CheckCircle size={24} className="text-emerald-500 mx-auto mb-2" />
              <p className="text-sm font-medium text-emerald-700 dark:text-emerald-400">Order Delivered</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
