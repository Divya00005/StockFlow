// ── Dashboard Page ───────────────────────────────────────────
// Phase 6 analytics dashboard — redesigned for Phase 7 (with Dark Mode).
// Preserves all analytics logic; removes inline header/nav (now in AppLayout).

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import {
  TrendingUp, ShoppingCart, Package, Boxes,
  AlertTriangle, XCircle, RefreshCw, ArrowRight,
} from 'lucide-react';
import api from '../api/axios.js';
import { formatCurrency, STATUS_HEX } from '../lib/constants.js';
import StatusBadge from '../components/ui/StatusBadge.jsx';
import { useTheme } from '../context/ThemeContext.jsx';

const RANGE_OPTIONS = [
  { value: '7d',  label: 'Last 7 days' },
  { value: '30d', label: 'Last 30 days' },
  { value: '90d', label: 'Last 90 days' },
  { value: 'all', label: 'All time' },
];

// ── Summary card ─────────────────────────────────────────────
function MetricCard({ label, value, icon: Icon, iconColor = 'text-indigo-600 dark:text-indigo-400', iconBg = 'bg-indigo-50 dark:bg-indigo-500/10', delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.2 }}
      className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-5 transition-colors"
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wide">{label}</p>
          <p className="mt-2 text-2xl font-semibold text-slate-900 dark:text-slate-100">{value}</p>
        </div>
        <div className={`p-2.5 rounded-lg transition-colors ${iconBg}`}>
          <Icon size={18} className={iconColor} strokeWidth={2} />
        </div>
      </div>
    </motion.div>
  );
}

// ── Chart card wrapper ────────────────────────────────────────
function ChartCard({ title, children, className = '' }) {
  return (
    <div className={`bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-5 transition-colors ${className}`}>
      <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-4">{title}</h3>
      {children}
    </div>
  );
}

const getTooltipStyle = (theme) => ({
  contentStyle: { backgroundColor: theme === 'dark' ? '#1e293b' : '#fff', borderColor: theme === 'dark' ? '#334155' : '#e2e8f0', borderRadius: 8, fontSize: 12 },
  itemStyle: { color: theme === 'dark' ? '#f8fafc' : '#334155' },
});

export default function DashboardPage() {
  const { theme } = useTheme();
  const [range, setRange] = useState('30d');
  const [data,  setData]  = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);

  useEffect(() => { fetchAnalytics(); }, [range]);

  async function fetchAnalytics() {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get(`/api/analytics/dashboard?range=${range}`);
      setData(res.data.data);
    } catch (err) {
      console.error(err);
      setError('Failed to load analytics data.');
    } finally {
      setLoading(false);
    }
  }

  // ── Loading state ─────────────────────────────────────────
  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-7 h-7 border-2 border-indigo-600 dark:border-indigo-400 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // ── Error state ───────────────────────────────────────────
  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-4">
        <XCircle size={36} className="text-red-400" />
        <p className="text-slate-600 dark:text-slate-400 text-sm">{error}</p>
        <button
          onClick={fetchAnalytics}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors"
        >
          <RefreshCw size={14} />
          Retry
        </button>
      </div>
    );
  }

  const s = data?.summary ?? {};
  const maxQty = data?.bestSellingProducts?.[0]?.totalQuantitySold || 1;
  const gridStroke = theme === 'dark' ? '#334155' : '#f1f5f9';
  const axisStroke = theme === 'dark' ? '#64748b' : '#94a3b8';

  return (
    <div className="space-y-6 max-w-7xl">

      {/* ── Page header ────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">Analytics Overview</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Track your business performance.</p>
        </div>

        {/* Range selector */}
        <select
          value={range}
          onChange={(e) => setRange(e.target.value)}
          className="self-start sm:self-auto px-3 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 hover:border-slate-300 dark:hover:border-slate-600 transition-colors"
        >
          {RANGE_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      </div>

      {/* ── Metric cards ───────────────────────────────────── */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="col-span-2 md:col-span-1 lg:col-span-2">
          <MetricCard label="Total Revenue"   value={formatCurrency(s.totalRevenue)}  icon={TrendingUp}    iconColor="text-indigo-600 dark:text-indigo-400" iconBg="bg-indigo-50 dark:bg-indigo-500/10"  delay={0} />
        </div>
        <MetricCard label="Total Orders"     value={s.totalOrders}                   icon={ShoppingCart}  iconColor="text-blue-600 dark:text-blue-400"   iconBg="bg-blue-50 dark:bg-blue-500/10"    delay={0.04} />
        <MetricCard label="Total Products"   value={s.totalProducts}                 icon={Package}       iconColor="text-violet-600 dark:text-violet-400" iconBg="bg-violet-50 dark:bg-violet-500/10"  delay={0.08} />
        <MetricCard label="Units in Stock"   value={s.totalUnitsInStock}             icon={Boxes}         iconColor="text-emerald-600 dark:text-emerald-400" iconBg="bg-emerald-50 dark:bg-emerald-500/10" delay={0.12} />
        <MetricCard label="Low Stock"        value={s.lowStockCount}                 icon={AlertTriangle} iconColor="text-amber-600 dark:text-amber-400"  iconBg="bg-amber-50 dark:bg-amber-500/10"   delay={0.16} />
        <MetricCard label="Out of Stock"     value={s.outOfStockCount}               icon={XCircle}       iconColor="text-red-600 dark:text-red-400"    iconBg="bg-red-50 dark:bg-red-500/10"     delay={0.20} />
      </div>

      {/* ── Trend charts ───────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ChartCard title="Revenue Trend">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data?.revenueTrend ?? []}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis dataKey="date" stroke={axisStroke} fontSize={11} tickFormatter={(v) => v.slice(5)} tickMargin={8} />
                <YAxis stroke={axisStroke} fontSize={11} tickFormatter={(v) => `₹${v >= 1000 ? `${(v/1000).toFixed(0)}k` : v}`} width={55} />
                <Tooltip {...getTooltipStyle(theme)} formatter={(value) => [formatCurrency(value), 'Revenue']} />
                <Line type="monotone" dataKey="revenue" stroke="#6366f1" strokeWidth={2.5} dot={false} activeDot={{ r: 5, fill: '#6366f1' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard title="Order Volume">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.orderVolumeTrend ?? []}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis dataKey="date" stroke={axisStroke} fontSize={11} tickFormatter={(v) => v.slice(5)} tickMargin={8} />
                <YAxis stroke={axisStroke} fontSize={11} allowDecimals={false} width={35} />
                <Tooltip {...getTooltipStyle(theme)} formatter={(value) => [value, 'Orders']} />
                <Bar dataKey="orders" fill="#6366f1" fillOpacity={theme === 'dark' ? 0.9 : 0.85} radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </div>

      {/* ── Bottom row ─────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

        {/* Best selling */}
        <ChartCard title="Top Products">
          {(data?.bestSellingProducts ?? []).length === 0 ? (
            <div className="flex items-center justify-center h-40 text-slate-400 text-sm">No sales data yet.</div>
          ) : (
            <div className="space-y-4">
              {data.bestSellingProducts.map((p) => {
                const width = Math.max(6, (p.totalQuantitySold / maxQty) * 100);
                return (
                  <div key={p.productId}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="font-medium text-slate-700 dark:text-slate-300 truncate mr-2" title={p.productName}>{p.productName}</span>
                      <span className="text-slate-500 dark:text-slate-400 whitespace-nowrap">{p.totalQuantitySold} units</span>
                    </div>
                    <div className="h-1.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                      <div className="h-full bg-indigo-500 dark:bg-indigo-400 rounded-full" style={{ width: `${width}%` }} />
                    </div>
                    <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">{formatCurrency(p.revenue)}</p>
                  </div>
                );
              })}
            </div>
          )}
        </ChartCard>

        {/* Revenue by category */}
        <ChartCard title="Revenue by Category">
          {(data?.revenueByCategory ?? []).length === 0 ? (
            <div className="flex items-center justify-center h-40 text-slate-400 text-sm">No category data yet.</div>
          ) : (
            <div className="h-52">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.revenueByCategory} layout="vertical" margin={{ left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} horizontal={false} />
                  <XAxis type="number" stroke={axisStroke} fontSize={10} tickFormatter={(v) => `₹${v >= 1000 ? `${(v/1000).toFixed(0)}k` : v}`} />
                  <YAxis type="category" dataKey="category" stroke={axisStroke} fontSize={10} width={80} />
                  <Tooltip {...getTooltipStyle(theme)} formatter={(value) => [formatCurrency(value), 'Revenue']} />
                  <Bar dataKey="revenue" fill="#3b82f6" fillOpacity={theme === 'dark' ? 0.9 : 0.85} radius={[0, 3, 3, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </ChartCard>

        {/* Status distribution */}
        <ChartCard title="Order Status">
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={(data?.orderStatusDistribution ?? []).filter((d) => d.count > 0)}
                  cx="50%" cy="45%"
                  innerRadius={55} outerRadius={75}
                  paddingAngle={4}
                  dataKey="count"
                  nameKey="status"
                  stroke="none"
                >
                  {(data?.orderStatusDistribution ?? []).filter((d) => d.count > 0).map((entry) => (
                    <Cell key={entry.status} fill={STATUS_HEX[entry.status] ?? '#94a3b8'} />
                  ))}
                </Pie>
                <Tooltip {...getTooltipStyle(theme)} />
                <Legend
                  verticalAlign="bottom" height={32} iconType="circle"
                  wrapperStyle={{ fontSize: '10px', paddingTop: '8px', color: theme === 'dark' ? '#cbd5e1' : '#334155' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </div>

      {/* ── Recent Orders ───────────────────────────────────── */}
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden transition-colors">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-700/50">
          <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200">Recent Orders</h3>
          <Link to="/orders" className="flex items-center gap-1 text-xs text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 font-medium transition-colors">
            View all <ArrowRight size={12} />
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-700/50 text-xs font-medium text-slate-400 dark:text-slate-500 uppercase tracking-wide bg-slate-50/50 dark:bg-slate-800/50">
                <th className="px-5 py-3">Order</th>
                <th className="px-5 py-3">Customer</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Items</th>
                <th className="px-5 py-3">Total</th>
                <th className="px-5 py-3">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 dark:divide-slate-700/50">
              {(data?.recentOrders ?? []).length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-5 py-10 text-center text-slate-400 dark:text-slate-500 text-sm">
                    No orders yet.
                  </td>
                </tr>
              ) : (
                (data?.recentOrders ?? []).map((order) => (
                  <tr key={order.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
                    <td className="px-5 py-3">
                      <Link to={`/orders/${order.id}`} className="font-medium text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 text-xs transition-colors">
                        {order.orderNumber}
                      </Link>
                    </td>
                    <td className="px-5 py-3 text-slate-700 dark:text-slate-300">{order.customerName}</td>
                    <td className="px-5 py-3"><StatusBadge status={order.status} /></td>
                    <td className="px-5 py-3 text-slate-500 dark:text-slate-400">{order.itemsCount}</td>
                    <td className="px-5 py-3 font-medium text-slate-900 dark:text-slate-100">{formatCurrency(order.subtotal)}</td>
                    <td className="px-5 py-3 text-slate-400 dark:text-slate-500 text-xs">{new Date(order.createdAt).toLocaleDateString('en-IN')}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
