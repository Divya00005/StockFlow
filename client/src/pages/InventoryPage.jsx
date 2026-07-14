// ── InventoryPage ─────────────────────────────────────────────
// Phase 7 redesign — inside AppLayout, light design system.
// Preserves all Phase 4 inventory logic.

import { useState, useEffect, useCallback } from 'react';
import { Package, Boxes, AlertTriangle, XCircle } from 'lucide-react';
import api from '../api/axios.js';
import StockBadge from '../components/products/StockBadge.jsx';
import StockActionModal from '../components/inventory/StockActionModal.jsx';
import MovementTable from '../components/inventory/MovementTable.jsx';

function SummaryCard({ label, value, valueClass = 'text-slate-900 dark:text-slate-100' }) {
  return (
    <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-5 transition-colors">
      <p className="text-xs font-medium text-slate-400 uppercase tracking-wide">{label}</p>
      <p className={`text-2xl font-semibold mt-2 ${valueClass}`}>{value}</p>
    </div>
  );
}

export default function InventoryPage() {
  const [products,       setProducts]       = useState([]);
  const [movements,      setMovements]      = useState([]);
  const [movementFilter, setMovementFilter] = useState('ALL');
  const [loading,        setLoading]        = useState(true);
  const [error,          setError]          = useState('');

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [modalType,       setModalType]       = useState(null);
  const [showModal,       setShowModal]       = useState(false);

  const fetchInventoryData = useCallback(async (activeFilter = 'ALL') => {
    setLoading(true);
    setError('');
    try {
      const [productsRes, movementsRes] = await Promise.all([
        api.get('/api/products'),
        api.get(activeFilter !== 'ALL' ? `/api/inventory/movements?type=${activeFilter}` : '/api/inventory/movements'),
      ]);
      setProducts(productsRes.data.products);
      setMovements(movementsRes.data.movements);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load inventory data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchInventoryData(movementFilter); }, [fetchInventoryData, movementFilter]);

  function openModal(product, type) { setSelectedProduct(product); setModalType(type); setShowModal(true); }
  function closeModal() { setShowModal(false); setSelectedProduct(null); setModalType(null); }
  function handleActionSuccess() { closeModal(); fetchInventoryData(movementFilter); }

  const totalProducts   = products.length;
  const totalUnits      = products.reduce((sum, p) => sum + p.stock, 0);
  const lowStockCount   = products.filter((p) => p.stock > 0 && p.stock <= p.lowStockThreshold).length;
  const outOfStockCount = products.filter((p) => p.stock === 0).length;

  return (
    <div className="max-w-7xl space-y-5">
      {/* Page header */}
      <div>
        <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">Inventory</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Stock movements, adjustments, and audit history.</p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <SummaryCard label="Total Products"    value={totalProducts}  />
        <SummaryCard label="Units in Stock"    value={totalUnits}     valueClass="text-indigo-600 dark:text-indigo-400" />
        <SummaryCard label="Low Stock Items"   value={lowStockCount}  valueClass={lowStockCount   > 0 ? 'text-amber-600 dark:text-amber-400' : 'text-slate-900 dark:text-slate-100'} />
        <SummaryCard label="Out of Stock"      value={outOfStockCount} valueClass={outOfStockCount > 0 ? 'text-red-600 dark:text-red-400'   : 'text-slate-900 dark:text-slate-100'} />
      </div>

      {/* Error */}
      {error && (
        <div className="px-3 py-2.5 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-lg text-red-700 dark:text-red-400 text-sm">{error}</div>
      )}

      {/* Stock ledger table */}
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden transition-colors">
        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-700/50">
          <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200">Stock Ledger & Quick Actions</h3>
        </div>

        {loading && products.length === 0 ? (
          <div className="flex items-center justify-center py-14 gap-2 text-slate-400">
            <div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
            <span className="text-sm">Loading…</span>
          </div>
        ) : products.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-14 text-center">
            <Boxes size={32} className="text-slate-300 dark:text-slate-600 mb-3" />
            <p className="text-sm font-medium text-slate-600 dark:text-slate-400">No products yet</p>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Add products in the Products section first.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-700/50 text-xs font-medium text-slate-400 dark:text-slate-500 uppercase tracking-wide bg-slate-50/50 dark:bg-slate-800/50">
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">SKU</th>
                  <th className="px-4 py-3 text-right">Stock</th>
                  <th className="px-4 py-3 text-right">Alert At</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-slate-700/50">
                {products.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
                    <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">{p.name}</td>
                    <td className="px-4 py-3 font-mono text-xs text-indigo-600 dark:text-indigo-400 whitespace-nowrap">{p.sku}</td>
                    <td className="px-4 py-3 text-right font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">{p.stock}</td>
                    <td className="px-4 py-3 text-right text-slate-400 dark:text-slate-500 whitespace-nowrap">{p.lowStockThreshold}</td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <StockBadge stock={p.stock} lowStockThreshold={p.lowStockThreshold} />
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => openModal(p, 'STOCK_IN')}
                          className="px-2.5 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 hover:bg-emerald-100 dark:hover:bg-emerald-500/20 rounded-md transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-emerald-500"
                        >
                          Stock In
                        </button>
                        <button
                          onClick={() => openModal(p, 'STOCK_OUT')}
                          className="px-2.5 py-1 text-xs font-medium text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 hover:bg-red-100 dark:hover:bg-red-500/20 rounded-md transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-red-500"
                        >
                          Stock Out
                        </button>
                        <button
                          onClick={() => openModal(p, 'ADJUST')}
                          className="px-2.5 py-1 text-xs font-medium text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 hover:bg-amber-100 dark:hover:bg-amber-500/20 rounded-md transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-amber-500"
                        >
                          Adjust
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Movement history */}
      <MovementTable
        movements={movements}
        activeFilter={movementFilter}
        onFilterChange={(filter) => { setMovementFilter(filter); fetchInventoryData(filter); }}
      />

      {showModal && (
        <StockActionModal
          product={selectedProduct}
          type={modalType}
          onSuccess={handleActionSuccess}
          onClose={closeModal}
        />
      )}
    </div>
  );
}
