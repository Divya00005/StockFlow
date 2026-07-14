// ── OrdersPage ─────────────────────────────────────────────
// Phase 7 redesign — inside AppLayout, light design system.
// Preserves all Phase 5 order logic.

import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Search, Plus } from 'lucide-react';
import api from '../api/axios.js';
import OrderTable from '../components/orders/OrderTable.jsx';

const STATUS_OPTIONS = [
  { value: '',          label: 'All Statuses' },
  { value: 'PLACED',    label: 'Placed' },
  { value: 'CONFIRMED', label: 'Confirmed' },
  { value: 'PICKED',    label: 'Picked' },
  { value: 'PACKED',    label: 'Packed' },
  { value: 'SHIPPED',   label: 'Shipped' },
  { value: 'DELIVERED', label: 'Delivered' },
  { value: 'CANCELLED', label: 'Cancelled' },
];

export default function OrdersPage() {
  const [orders,       setOrders]       = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [error,        setError]        = useState('');
  const [searchInput,  setSearchInput]  = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [activeSearch, setActiveSearch] = useState('');
  const debounceRef = useRef(null);

  async function fetchOrders(search, status) {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (status) params.set('status', status);
      const qs = params.toString() ? `?${params.toString()}` : '';
      const res = await api.get(`/api/orders${qs}`);
      setOrders(res.data.orders);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load orders.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { fetchOrders('', ''); }, []);

  function handleSearchChange(e) {
    const value = e.target.value;
    setSearchInput(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setActiveSearch(value.trim());
      fetchOrders(value.trim(), statusFilter);
    }, 300);
  }

  function handleStatusChange(e) {
    const value = e.target.value;
    setStatusFilter(value);
    fetchOrders(activeSearch, value);
  }

  return (
    <div className="max-w-7xl space-y-5">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">Orders</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Manage customer orders and track fulfilment.</p>
        </div>
        <Link
          to="/orders/new"
          id="create-order-btn"
          className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors"
        >
          <Plus size={15} strokeWidth={2.5} />
          Create Order
        </Link>
      </div>

      {/* Table card */}
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden transition-colors">
        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row gap-3 px-4 py-3 border-b border-slate-100 dark:border-slate-700/50">
          <div className="relative flex-1">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              id="order-search-input"
              type="text"
              placeholder="Search by order #, customer…"
              value={searchInput}
              onChange={handleSearchChange}
              className="w-full pl-9 pr-4 py-2 text-sm bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors"
            />
          </div>
          <select
            id="order-status-filter"
            value={statusFilter}
            onChange={handleStatusChange}
            className="px-3 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors min-w-[140px]"
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>

        {/* Error */}
        {error && (
          <div className="mx-4 my-3 px-3 py-2.5 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-lg text-red-700 dark:text-red-400 text-sm">{error}</div>
        )}

        {/* Loading / Table */}
        {loading ? (
          <div className="flex items-center justify-center py-16 gap-2 text-slate-400">
            <div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
            <span className="text-sm">Loading…</span>
          </div>
        ) : (
          <OrderTable orders={orders} />
        )}
      </div>
    </div>
  );
}
