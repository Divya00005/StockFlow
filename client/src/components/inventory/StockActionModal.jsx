// ── StockActionModal ─────────────────────────────────────────
// Phase 7 redesign — light design system. Preserves Phase 4 logic.

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import api from '../../api/axios.js';

const TYPE_META = {
  STOCK_IN:  { title: 'Add Stock',         buttonLabel: 'Add Stock',          buttonClass: 'bg-emerald-600 hover:bg-emerald-700' },
  STOCK_OUT: { title: 'Remove Stock',      buttonLabel: 'Remove Stock',       buttonClass: 'bg-red-600 hover:bg-red-700' },
  ADJUST:    { title: 'Adjust Stock Count', buttonLabel: 'Apply Adjustment', buttonClass: 'bg-amber-600 hover:bg-amber-700' },
};

const inputClass = 'w-full px-3 py-2 bg-white dark:bg-slate-900/50 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 text-sm placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors';
const labelClass = 'block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1';

export default function StockActionModal({ product, type, onSuccess, onClose }) {
  const [quantity, setQuantity] = useState('');
  const [newStock, setNewStock] = useState('');
  const [note,     setNote]     = useState('');
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState('');

  useEffect(() => { setQuantity(''); setNewStock(''); setNote(''); setError(''); }, [product, type]);

  if (!product) return null;

  const meta = TYPE_META[type] ?? { title: 'Stock Action', buttonLabel: 'Submit', buttonClass: 'bg-indigo-600 hover:bg-indigo-700' };

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      let url = `/api/inventory/${product.id}`;
      let payload = { note: note.trim() };

      if (type === 'STOCK_IN') {
        url += '/stock-in';
        if (!quantity) throw new Error('Quantity is required.');
        payload.quantity = parseInt(quantity, 10);
      } else if (type === 'STOCK_OUT') {
        url += '/stock-out';
        if (!quantity) throw new Error('Quantity is required.');
        payload.quantity = parseInt(quantity, 10);
      } else if (type === 'ADJUST') {
        url += '/adjust';
        if (newStock === '') throw new Error('New Stock count is required.');
        payload.newStock = parseInt(newStock, 10);
      }

      const res = await api.post(url, payload);
      onSuccess(res.data);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm"
        onClick={(e) => e.target === e.currentTarget && onClose()}
      >
        <motion.div
          initial={{ scale: 0.97, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.97, opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="w-full max-w-md bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-200 dark:border-slate-700 overflow-hidden transition-colors"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-700/50">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">{meta.title}</h2>
            <button onClick={onClose} className="p-1.5 rounded-md text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700/50 transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-slate-500" aria-label="Close">
              <X size={16} />
            </button>
          </div>

          {/* Body */}
          <form onSubmit={handleSubmit} noValidate className="px-5 py-5 space-y-4">
            {error && (
              <div className="px-3 py-2.5 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-lg text-red-700 dark:text-red-400 text-sm">{error}</div>
            )}

            {/* Product info */}
            <div className="bg-slate-50 dark:bg-slate-900/50 rounded-lg p-3 border border-slate-200 dark:border-slate-700 transition-colors">
              <p className="text-xs text-slate-500 dark:text-slate-400">Product</p>
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-0.5">{product.name}</p>
              <p className="text-xs font-mono text-indigo-600 dark:text-indigo-400 mt-0.5">{product.sku}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5">
                Current stock: <span className="font-semibold text-slate-800 dark:text-slate-200">{product.stock}</span>
              </p>
            </div>

            {(type === 'STOCK_IN' || type === 'STOCK_OUT') ? (
              <div>
                <label htmlFor="modal-quantity" className={labelClass}>
                  {type === 'STOCK_IN' ? 'Quantity to Add *' : 'Quantity to Remove *'}
                </label>
                <input id="modal-quantity" type="number" min="1" step="1" value={quantity} onChange={(e) => setQuantity(e.target.value)} placeholder={type === 'STOCK_IN' ? 'e.g. 10' : 'e.g. 5'} className={inputClass} required />
              </div>
            ) : (
              <div>
                <label htmlFor="modal-newstock" className={labelClass}>New Physical Count *</label>
                <input id="modal-newstock" type="number" min="0" step="1" value={newStock} onChange={(e) => setNewStock(e.target.value)} placeholder="e.g. 25" className={inputClass} required />
              </div>
            )}

            <div>
              <label htmlFor="modal-note" className={labelClass}>Note / Reason</label>
              <input id="modal-note" type="text" value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Supplier delivery, damage count…" className={inputClass} />
            </div>
          </form>

          {/* Footer */}
          <div className="flex items-center justify-end gap-3 px-5 py-4 border-t border-slate-100 dark:border-slate-700/50 bg-slate-50 dark:bg-slate-800">
            <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 border border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 rounded-lg bg-white dark:bg-slate-900/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500">
              Cancel
            </button>
            <button
              id="modal-submit-btn"
              type="submit"
              onClick={handleSubmit}
              disabled={loading}
              className={`px-4 py-2 text-sm font-medium text-white rounded-lg transition-colors ${meta.buttonClass} disabled:opacity-60 disabled:cursor-not-allowed`}
            >
              {loading ? 'Processing…' : meta.buttonLabel}
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
