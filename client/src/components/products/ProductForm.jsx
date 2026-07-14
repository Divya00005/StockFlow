// ── ProductForm ───────────────────────────────────────────────
// Modal for creating and editing products — Phase 7 redesign.
// Preserves all Phase 3 business logic.

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import api from '../../api/axios.js';

const EMPTY_FORM = {
  name: '', sku: '', category: '',
  costPrice: '', sellingPrice: '',
  stock: '', lowStockThreshold: '',
};

const inputClass = 'w-full px-3 py-2 bg-white dark:bg-slate-900/50 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 text-sm placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors';
const labelClass = 'block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1';

export default function ProductForm({ product, onSuccess, onClose }) {
  const isEdit = Boolean(product);
  const [form,    setForm]    = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState('');

  useEffect(() => {
    if (product) {
      setForm({
        name: product.name ?? '', sku: product.sku ?? '',
        category: product.category ?? '',
        costPrice: product.costPrice ?? '', sellingPrice: product.sellingPrice ?? '',
        stock: product.stock ?? '', lowStockThreshold: product.lowStockThreshold ?? '',
      });
    } else {
      setForm(EMPTY_FORM);
    }
    setError('');
  }, [product]);

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const payload = {
        name: form.name.trim(), sku: form.sku.trim(), category: form.category.trim(),
        costPrice: parseFloat(form.costPrice),
        sellingPrice: parseFloat(form.sellingPrice),
        lowStockThreshold: form.lowStockThreshold !== '' ? parseInt(form.lowStockThreshold, 10) : 5,
      };
      if (!isEdit) payload.stock = form.stock !== '' ? parseInt(form.stock, 10) : 0;

      const response = isEdit
        ? await api.put(`/api/products/${product.id}`, payload)
        : await api.post('/api/products', payload);

      onSuccess(response.data.product);
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong. Please try again.');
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
          className="w-full max-w-lg bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-200 dark:border-slate-700 overflow-hidden transition-colors"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-700/50">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {isEdit ? 'Edit Product' : 'Add Product'}
            </h2>
            <button
              onClick={onClose}
              className="p-1.5 rounded-md text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700/50 transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-slate-500"
              aria-label="Close"
            >
              <X size={16} />
            </button>
          </div>

          {/* Body */}
          <form id="product-form-inner" onSubmit={handleSubmit} noValidate className="px-5 py-5 space-y-4 overflow-y-auto max-h-[70vh]">
            {error && (
              <div className="px-3 py-2.5 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-lg text-red-700 dark:text-red-400 text-sm">
                {error}
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="pf-name" className={labelClass}>Product Name *</label>
                <input id="pf-name" name="name" type="text" value={form.name} onChange={handleChange} placeholder="Wireless Mouse" className={inputClass} />
              </div>
              <div>
                <label htmlFor="pf-sku" className={labelClass}>SKU *</label>
                <input id="pf-sku" name="sku" type="text" value={form.sku} onChange={handleChange} placeholder="WM-001" className={inputClass} />
              </div>
            </div>

            <div>
              <label htmlFor="pf-category" className={labelClass}>Category *</label>
              <input id="pf-category" name="category" type="text" value={form.category} onChange={handleChange} placeholder="Electronics" className={inputClass} />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="pf-costPrice" className={labelClass}>Cost Price (₹) *</label>
                <input id="pf-costPrice" name="costPrice" type="number" min="0" step="0.01" value={form.costPrice} onChange={handleChange} placeholder="500" className={inputClass} />
              </div>
              <div>
                <label htmlFor="pf-sellingPrice" className={labelClass}>Selling Price (₹) *</label>
                <input id="pf-sellingPrice" name="sellingPrice" type="number" min="0" step="0.01" value={form.sellingPrice} onChange={handleChange} placeholder="799" className={inputClass} />
              </div>
            </div>

            <div className={isEdit ? 'w-full' : 'grid grid-cols-2 gap-4'}>
              {!isEdit && (
                <div>
                  <label htmlFor="pf-stock" className={labelClass}>Opening Stock</label>
                  <input id="pf-stock" name="stock" type="number" min="0" step="1" value={form.stock} onChange={handleChange} placeholder="0" className={inputClass} />
                </div>
              )}
              <div>
                <label htmlFor="pf-lowStockThreshold" className={labelClass}>Low Stock Alert At</label>
                <input id="pf-lowStockThreshold" name="lowStockThreshold" type="number" min="0" step="1" value={form.lowStockThreshold} onChange={handleChange} placeholder="5" className={inputClass} />
              </div>
            </div>
          </form>

          {/* Footer */}
          <div className="flex items-center justify-end gap-3 px-5 py-4 border-t border-slate-100 dark:border-slate-700/50 bg-slate-50 dark:bg-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 border border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 rounded-lg bg-white dark:bg-slate-900/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              Cancel
            </button>
            <button
              id={isEdit ? 'product-save-btn' : 'product-create-btn'}
              type="submit"
              form="product-form-inner"
              disabled={loading}
              className="px-4 py-2 text-sm font-medium bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed text-white rounded-lg transition-colors"
            >
              {loading ? (isEdit ? 'Saving…' : 'Creating…') : (isEdit ? 'Save Changes' : 'Create Product')}
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
