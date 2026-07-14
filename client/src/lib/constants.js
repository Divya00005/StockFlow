// Shared design tokens and constants for Phase 7 UI
export const STATUS_COLORS = {
  PLACED:    { bg: 'bg-indigo-50 dark:bg-indigo-500/10',  text: 'text-indigo-700 dark:text-indigo-400',  border: 'border-indigo-200 dark:border-indigo-500/20',  dot: 'bg-indigo-500'  },
  CONFIRMED: { bg: 'bg-blue-50 dark:bg-blue-500/10',    text: 'text-blue-700 dark:text-blue-400',    border: 'border-blue-200 dark:border-blue-500/20',    dot: 'bg-blue-500'    },
  PICKED:    { bg: 'bg-amber-50 dark:bg-amber-500/10',   text: 'text-amber-700 dark:text-amber-400',   border: 'border-amber-200 dark:border-amber-500/20',   dot: 'bg-amber-500'   },
  PACKED:    { bg: 'bg-orange-50 dark:bg-orange-500/10',  text: 'text-orange-700 dark:text-orange-400',  border: 'border-orange-200 dark:border-orange-500/20',  dot: 'bg-orange-500'  },
  SHIPPED:   { bg: 'bg-violet-50 dark:bg-violet-500/10',  text: 'text-violet-700 dark:text-violet-400',  border: 'border-violet-200 dark:border-violet-500/20',  dot: 'bg-violet-500'  },
  DELIVERED: { bg: 'bg-emerald-50 dark:bg-emerald-500/10', text: 'text-emerald-700 dark:text-emerald-400', border: 'border-emerald-200 dark:border-emerald-500/20', dot: 'bg-emerald-500' },
  CANCELLED: { bg: 'bg-red-50 dark:bg-red-500/10',     text: 'text-red-700 dark:text-red-400',     border: 'border-red-200 dark:border-red-500/20',     dot: 'bg-red-500'     },
};

// For recharts (hex colors)
export const STATUS_HEX = {
  PLACED:    '#6366f1',
  CONFIRMED: '#3b82f6',
  PICKED:    '#f59e0b',
  PACKED:    '#f97316',
  SHIPPED:   '#8b5cf6',
  DELIVERED: '#10b981',
  CANCELLED: '#ef4444',
};

export const formatCurrency = (value) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value ?? 0);
