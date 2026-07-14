// ── ProductTable ──────────────────────────────────────────────
// Product list table — Phase 7 light design system.
import { Pencil, Trash2 } from 'lucide-react';
import StockBadge from './StockBadge.jsx';
import { formatCurrency } from '../../lib/constants.js';

export default function ProductTable({ products, onEdit, onDelete }) {
  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="w-12 h-12 bg-slate-100 dark:bg-slate-800 rounded-xl flex items-center justify-center mb-3 transition-colors">
          <span className="text-2xl">📦</span>
        </div>
        <p className="text-sm font-medium text-slate-700 dark:text-slate-300">No products found</p>
        <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Add your first product using the button above.</p>
      </div>
    );
  }

  function handleDeleteClick(product) {
    if (window.confirm(`Delete "${product.name}" (${product.sku})?\n\nThis action cannot be undone.`)) {
      onDelete(product.id);
    }
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm text-left">
        <thead>
          <tr className="border-b border-slate-100 dark:border-slate-700/50 text-xs font-medium text-slate-400 dark:text-slate-500 uppercase tracking-wide bg-slate-50/50 dark:bg-slate-800/50">
            <th className="px-4 py-3">Product</th>
            <th className="px-4 py-3">SKU</th>
            <th className="px-4 py-3">Category</th>
            <th className="px-4 py-3 text-right">Cost</th>
            <th className="px-4 py-3 text-right">Price</th>
            <th className="px-4 py-3 text-right">Stock</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-50 dark:divide-slate-700/50">
          {products.map((product) => (
            <tr key={product.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
              <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">{product.name}</td>
              <td className="px-4 py-3 font-mono text-xs text-indigo-600 dark:text-indigo-400 whitespace-nowrap">{product.sku}</td>
              <td className="px-4 py-3 text-slate-500 dark:text-slate-400 whitespace-nowrap">{product.category}</td>
              <td className="px-4 py-3 text-slate-500 dark:text-slate-400 text-right whitespace-nowrap">{formatCurrency(product.costPrice)}</td>
              <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-100 text-right whitespace-nowrap">{formatCurrency(product.sellingPrice)}</td>
              <td className="px-4 py-3 text-right whitespace-nowrap">
                <span className={`font-medium ${product.stock === 0 ? 'text-red-600 dark:text-red-400' : 'text-slate-900 dark:text-slate-100'}`}>{product.stock}</span>
              </td>
              <td className="px-4 py-3 whitespace-nowrap">
                <StockBadge stock={product.stock} lowStockThreshold={product.lowStockThreshold} />
              </td>
              <td className="px-4 py-3 whitespace-nowrap text-right">
                <div className="flex items-center justify-end gap-1.5">
                  <button
                    onClick={() => onEdit(product)}
                    className="p-1.5 rounded-md text-slate-400 dark:text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-500/10 transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-indigo-500"
                    title="Edit product"
                  >
                    <Pencil size={14} />
                  </button>
                  <button
                    onClick={() => handleDeleteClick(product)}
                    className="p-1.5 rounded-md text-slate-400 dark:text-slate-500 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-red-500"
                    title="Delete product"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
