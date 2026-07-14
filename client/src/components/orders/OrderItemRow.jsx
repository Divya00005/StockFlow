// ─── OrderItemRow ─────────────────────────────────────────────
// Renders a single row in the order items table.
// Displays product info, quantity, unit price (snapshot), and line total.

export default function OrderItemRow({ item }) {
  const unitPrice = Number(item.unitPrice);
  const lineTotal = Number(item.lineTotal);

  return (
    <tr className="hover:bg-gray-800/40 transition-colors">
      <td className="px-4 py-3 font-medium text-white whitespace-nowrap">
        {item.product?.name ?? '—'}
      </td>
      <td className="px-4 py-3 font-mono text-indigo-400 whitespace-nowrap">
        {item.product?.sku ?? '—'}
      </td>
      <td className="px-4 py-3 text-right text-gray-300 whitespace-nowrap">
        {item.quantity}
      </td>
      <td className="px-4 py-3 text-right text-gray-300 whitespace-nowrap">
        ₹{unitPrice.toFixed(2)}
      </td>
      <td className="px-4 py-3 text-right font-semibold text-white whitespace-nowrap">
        ₹{lineTotal.toFixed(2)}
      </td>
    </tr>
  );
}
