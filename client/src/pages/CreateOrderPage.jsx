// ── CreateOrderPage ───────────────────────────────────────────
// Phase 7 redesign — inside AppLayout, light design system.
// Preserves all Phase 5 order creation logic.
// IMPORTANT: Frontend prices are DISPLAY PREVIEW ONLY.
// Backend independently calculates unitPrice, lineTotal, subtotal.

import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Trash2, ChevronLeft } from 'lucide-react';
import api from '../api/axios.js';
import { formatCurrency } from '../lib/constants.js';

const inputClass = 'w-full px-3 py-2 bg-white dark:bg-slate-900/50 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 text-sm placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors';
const labelClass = 'block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1';

export default function CreateOrderPage() {
  const navigate = useNavigate();

  const [products,        setProducts]        = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [customerName,    setCustomerName]    = useState('');
  const [customerEmail,   setCustomerEmail]   = useState('');
  const [customerPhone,   setCustomerPhone]   = useState('');
  const [items,           setItems]           = useState([{ productId: '', quantity: 1 }]);
  const [submitting,      setSubmitting]      = useState(false);
  const [error,           setError]           = useState('');

  useEffect(() => {
    api.get('/api/products')
      .then((res) => setProducts(res.data.products))
      .catch(() => setError('Failed to load products.'))
      .finally(() => setLoadingProducts(false));
  }, []);

  const selectedProductIds = new Set(items.map((i) => i.productId).filter(Boolean));
  function addItem() { setItems((p) => [...p, { productId: '', quantity: 1 }]); }
  function removeItem(idx) { setItems((p) => p.filter((_, i) => i !== idx)); }
  function updateItem(idx, field, value) { setItems((p) => p.map((item, i) => i === idx ? { ...item, [field]: value } : item)); }
  function getProduct(id) { return products.find((p) => p.id === id) || null; }
  function getLineTotal(item) {
    const p = getProduct(item.productId);
    if (!p) return 0;
    const q = parseInt(item.quantity, 10);
    return (!q || q <= 0) ? 0 : p.sellingPrice * q;
  }
  const previewSubtotal = items.reduce((sum, i) => sum + getLineTotal(i), 0);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (!customerName.trim()) { setError('Customer name is required.'); return; }
    const validItems = items.filter((i) => i.productId);
    if (validItems.length === 0) { setError('Please add at least one product.'); return; }
    for (const item of validItems) {
      const qty = parseInt(item.quantity, 10);
      if (!qty || qty <= 0) { setError('All quantities must be positive whole numbers.'); return; }
    }
    setSubmitting(true);
    try {
      const res = await api.post('/api/orders', {
        customerName: customerName.trim(),
        customerEmail: customerEmail.trim() || undefined,
        customerPhone: customerPhone.trim() || undefined,
        items: validItems.map((i) => ({ productId: i.productId, quantity: parseInt(i.quantity, 10) })),
      });
      navigate(`/orders/${res.data.order.id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create order.');
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-4xl space-y-5">
      {/* Page header */}
      <div className="flex items-center gap-3">
        <Link to="/orders" className="p-1.5 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors">
          <ChevronLeft size={18} />
        </Link>
        <div>
          <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">Create Order</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Fill in customer details and add products.</p>
        </div>
      </div>

      {/* Error banner */}
      {error && (
        <div id="create-order-error" className="px-3 py-2.5 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">{error}</div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">

        {/* Customer Details */}
        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-5 transition-colors">
          <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-4">Customer Details</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className={labelClass}>Customer Name <span className="text-red-500">*</span></label>
              <input id="customer-name-input" type="text" value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder="e.g. Rahul Sharma" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Email (optional)</label>
              <input id="customer-email-input" type="email" value={customerEmail} onChange={(e) => setCustomerEmail(e.target.value)} placeholder="rahul@example.com" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Phone (optional)</label>
              <input id="customer-phone-input" type="tel" value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} placeholder="9876543210" className={inputClass} />
            </div>
          </div>
        </div>

        {/* Order Items */}
        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-5 transition-colors">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200">Order Items</h3>
            <button
              type="button"
              id="add-product-btn"
              onClick={addItem}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-500/20 hover:bg-indigo-100 dark:hover:bg-indigo-500/20 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-indigo-500"
            >
              <Plus size={12} strokeWidth={2.5} /> Add Product
            </button>
          </div>

          {loadingProducts ? (
            <div className="flex items-center gap-2 py-8 text-slate-400">
              <div className="w-4 h-4 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
              <span className="text-sm">Loading products…</span>
            </div>
          ) : products.length === 0 ? (
            <div className="py-8 text-center text-slate-500 text-sm">
              No products found. <Link to="/products" className="text-indigo-600 hover:underline">Create a product first.</Link>
            </div>
          ) : (
            <div className="space-y-3">
              {/* Column headers */}
              <div className="hidden sm:grid grid-cols-12 gap-3 text-xs font-medium text-slate-400 uppercase tracking-wide px-1">
                <div className="col-span-5">Product</div>
                <div className="col-span-2 text-right">Stock</div>
                <div className="col-span-2 text-right">Unit Price</div>
                <div className="col-span-2 text-right">Qty</div>
                <div className="col-span-1" />
              </div>

              {items.map((item, index) => {
                const product = getProduct(item.productId);
                const lineTotal = getLineTotal(item);
                return (
                  <div key={index} className="grid grid-cols-12 gap-3 items-center bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700/50 rounded-lg px-3 py-3 transition-colors">
                    <div className="col-span-12 sm:col-span-5">
                      <select
                        id={`product-select-${index}`}
                        value={item.productId}
                        onChange={(e) => updateItem(index, 'productId', e.target.value)}
                        className="w-full px-3 py-2 bg-white dark:bg-slate-900/50 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors"
                      >
                        <option value="">— Select product —</option>
                        {products.map((p) => (
                          <option key={p.id} value={p.id} disabled={selectedProductIds.has(p.id) && p.id !== item.productId}>
                            {p.name} — {p.sku} — Stock: {p.stock}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="col-span-4 sm:col-span-2 text-right text-sm">
                      {product ? (
                        <span className={product.stock === 0 ? 'text-red-600 font-medium' : 'text-slate-500 dark:text-slate-400'}>{product.stock} units</span>
                      ) : <span className="text-slate-300 dark:text-slate-600">—</span>}
                    </div>

                    <div className="col-span-4 sm:col-span-2 text-right text-sm text-slate-600 dark:text-slate-400">
                      {product ? formatCurrency(product.sellingPrice) : '—'}
                    </div>

                    <div className="col-span-3 sm:col-span-2">
                      <input
                        id={`quantity-input-${index}`}
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={(e) => updateItem(index, 'quantity', e.target.value)}
                        className="w-full px-2 py-2 bg-white dark:bg-slate-900/50 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 text-sm text-right focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors"
                      />
                    </div>

                    <div className="col-span-1 flex justify-end">
                      {items.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeItem(index)}
                          className="p-1 rounded text-slate-400 dark:text-slate-500 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-red-500"
                          title="Remove item"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>

                    {product && (
                      <div className="col-span-12 text-right text-xs text-slate-500 dark:text-slate-400">
                        Line total (preview): <span className="text-slate-900 dark:text-slate-100 font-medium">{formatCurrency(lineTotal)}</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Subtotal preview */}
          {items.some((i) => i.productId) && (
            <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-700/50 flex justify-end">
              <div className="text-right">
                <p className="text-xs text-slate-400 mb-1">Preview Subtotal (backend recalculates)</p>
                <p id="subtotal-preview" className="text-2xl font-semibold text-slate-900 dark:text-slate-100">{formatCurrency(previewSubtotal)}</p>
              </div>
            </div>
          )}
        </div>

        {/* Submit */}
        <div className="flex items-center justify-end gap-3 pt-1">
          <Link to="/orders" className="px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-lg">
            Cancel
          </Link>
          <button
            type="submit"
            id="submit-order-btn"
            disabled={submitting}
            className="inline-flex items-center gap-2 px-5 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white text-sm font-medium rounded-lg transition-colors"
          >
            {submitting && <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />}
            {submitting ? 'Creating…' : 'Create Order'}
          </button>
        </div>
      </form>
    </div>
  );
}
