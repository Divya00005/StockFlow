// ─── OrderStatusBadge ─────────────────────────────────────────
// Renders a colored pill badge for an order's status.
// Colors are derived from status value — nothing stored in the database.

const STATUS_STYLES = {
  PLACED:    'bg-blue-900/40 border-blue-700 text-blue-300',
  CONFIRMED: 'bg-indigo-900/40 border-indigo-700 text-indigo-300',
  PICKED:    'bg-amber-900/40 border-amber-700 text-amber-300',
  PACKED:    'bg-orange-900/40 border-orange-700 text-orange-300',
  SHIPPED:   'bg-purple-900/40 border-purple-700 text-purple-300',
  DELIVERED: 'bg-green-900/40 border-green-700 text-green-300',
  CANCELLED: 'bg-red-900/40 border-red-700 text-red-300',
};

const STATUS_LABELS = {
  PLACED:    'Placed',
  CONFIRMED: 'Confirmed',
  PICKED:    'Picked',
  PACKED:    'Packed',
  SHIPPED:   'Shipped',
  DELIVERED: 'Delivered',
  CANCELLED: 'Cancelled',
};

export default function OrderStatusBadge({ status }) {
  const style = STATUS_STYLES[status] || 'bg-gray-800 border-gray-700 text-gray-400';
  const label = STATUS_LABELS[status] || status;

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${style}`}
    >
      {label}
    </span>
  );
}
