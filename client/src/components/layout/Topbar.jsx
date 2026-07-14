// ── Topbar ───────────────────────────────────────────────────
// Sticky top bar: hamburger (mobile), page context, theme toggle.

import { Menu, Sun, Moon } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext.jsx';

const PAGE_TITLES = {
  '/dashboard': 'Dashboard',
  '/products':  'Products',
  '/inventory': 'Inventory',
  '/orders':    'Orders',
  '/orders/new':'New Order',
};

export default function Topbar({ onMenuClick }) {
  const { pathname } = useLocation();
  const { theme, toggleTheme } = useTheme();
  // Match /orders/:id pattern
  const title = PAGE_TITLES[pathname] ?? (pathname.startsWith('/orders/') ? 'Order Detail' : 'StockFlow');

  return (
    <header className="sticky top-0 z-20 h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-4 lg:px-6 transition-colors">
      <div className="flex items-center gap-4">
        {/* Hamburger — only on mobile */}
        <button
          onClick={onMenuClick}
          className="p-2 -ml-1 rounded-md text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-300 transition-colors lg:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          aria-label="Open navigation"
        >
          <Menu size={20} />
        </button>

        {/* Page title */}
        <h1 className="text-base font-semibold text-slate-800 dark:text-slate-100">{title}</h1>
      </div>

      {/* Theme Toggle */}
      <button
        onClick={toggleTheme}
        className="p-2 rounded-md text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-300 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        aria-label="Toggle theme"
        title={theme === 'dark' ? "Switch to light mode" : "Switch to dark mode"}
      >
        {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
      </button>
    </header>
  );
}
