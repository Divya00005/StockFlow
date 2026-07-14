// ── ProductsPage ─────────────────────────────────────────────
// Phase 7 redesign — runs inside AppLayout (no inline header/nav).
// Preserves all Phase 3 CRUD logic.

import { useState, useEffect, useCallback } from 'react';
import { Search, Plus } from 'lucide-react';
import api from '../api/axios.js';
import ProductForm from '../components/products/ProductForm.jsx';
import ProductTable from '../components/products/ProductTable.jsx';

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [search,   setSearch]   = useState('');
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState('');

  const [formProduct, setFormProduct] = useState(null);
  const [showForm,    setShowForm]    = useState(false);

  const fetchProducts = useCallback(async (searchTerm = '') => {
    setLoading(true);
    setError('');
    try {
      const params = searchTerm.trim() ? `?search=${encodeURIComponent(searchTerm.trim())}` : '';
      const res = await api.get(`/api/products${params}`);
      setProducts(res.data.products);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load products.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchProducts(''); }, [fetchProducts]);

  useEffect(() => {
    const timer = setTimeout(() => fetchProducts(search), 300);
    return () => clearTimeout(timer);
  }, [search, fetchProducts]);

  function openCreate() { setFormProduct(undefined); setShowForm(true); }
  function openEdit(p)  { setFormProduct(p);         setShowForm(true); }
  function closeForm()  { setShowForm(false);         setFormProduct(null); }

  function handleFormSuccess() { closeForm(); fetchProducts(search); }

  async function handleDelete(productId) {
    try {
      await api.delete(`/api/products/${productId}`);
      setProducts((prev) => prev.filter((p) => p.id !== productId));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete product.');
    }
  }

  return (
    <div className="max-w-7xl space-y-5">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">Products</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{products.length} product{products.length !== 1 ? 's' : ''} in your catalogue</p>
        </div>
        <button
          id="add-product-btn"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors"
        >
          <Plus size={15} strokeWidth={2.5} />
          Add Product
        </button>
      </div>

      {/* Search + table card */}
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden transition-colors">
        {/* Toolbar */}
        <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-700/50">
          <div className="relative w-full sm:w-72">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              id="product-search"
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, SKU, or category…"
              className="w-full pl-9 pr-4 py-2 text-sm bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors"
            />
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="mx-4 my-3 px-3 py-2.5 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-lg text-red-700 dark:text-red-400 text-sm">{error}</div>
        )}

        {/* Loading */}
        {loading ? (
          <div className="flex items-center justify-center py-16 gap-2 text-slate-400">
            <div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
            <span className="text-sm">Loading…</span>
          </div>
        ) : products.length === 0 && search.trim() ? (
          <div className="py-14 text-center text-slate-400 text-sm">
            <Search size={28} className="mx-auto mb-3 text-slate-300" />
            <p>No products match "{search}"</p>
          </div>
        ) : (
          <ProductTable products={products} onEdit={openEdit} onDelete={handleDelete} />
        )}
      </div>

      {showForm && (
        <ProductForm product={formProduct} onSuccess={handleFormSuccess} onClose={closeForm} />
      )}
    </div>
  );
}
