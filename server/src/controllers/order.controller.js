import {
  createOrder,
  getOrders,
  getOrderById,
  updateOrderStatus,
  cancelOrder,
} from '../services/order.service.js';

// ─── Order Controller ─────────────────────────────────────────
// Thin HTTP layer. Reads req, validates input, calls service, writes res.
// Business logic and Prisma queries live in order.service.js.
//
// SECURITY:
//  - userId is ALWAYS taken from req.user.id (set by authenticate middleware).
//  - unitPrice, lineTotal, subtotal, orderNumber, status are NEVER accepted
//    from the frontend — all financial values come from the database.

const VALID_STATUSES = new Set([
  'PLACED', 'CONFIRMED', 'PICKED', 'PACKED', 'SHIPPED', 'DELIVERED', 'CANCELLED',
]);

/** Basic email format check */
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/** Checks a value is a positive integer */
function isPositiveInteger(val) {
  return Number.isInteger(val) && val >= 1;
}

// ─── POST /api/orders ─────────────────────────────────────────
export async function create(req, res) {
  try {
    const userId = req.user.id; // always from JWT — never from body

    // Extract customer info
    const customerName  = (req.body.customerName  || '').trim();
    const customerEmail = (req.body.customerEmail || '').trim() || null;
    const customerPhone = (req.body.customerPhone || '').trim() || null;
    const items         = req.body.items;

    // ── Validation ────────────────────────────────────────────
    if (!customerName) {
      return res.status(400).json({ success: false, message: 'Customer name is required.' });
    }

    if (customerEmail && !isValidEmail(customerEmail)) {
      return res.status(400).json({ success: false, message: 'Customer email is not a valid email address.' });
    }

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Order must contain at least one item.' });
    }

    // Validate each item
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      if (!item.productId || typeof item.productId !== 'string') {
        return res.status(400).json({
          success: false,
          message: `Item ${i + 1}: productId is required and must be a string.`,
        });
      }
      const qty = Number(item.quantity);
      if (!isPositiveInteger(qty)) {
        return res.status(400).json({
          success: false,
          message: `Item ${i + 1}: quantity must be a positive whole number.`,
        });
      }
      // Normalise quantity to integer
      items[i] = { productId: item.productId.trim(), quantity: qty };
    }

    // Check for duplicate productIds in the same order
    const productIdList = items.map((i) => i.productId);
    const uniqueProductIds = new Set(productIdList);
    if (uniqueProductIds.size !== productIdList.length) {
      return res.status(400).json({
        success: false,
        message: 'Duplicate products in order. Each product may appear only once per order. Combine quantities into a single line.',
      });
    }

    const order = await createOrder(userId, {
      customerName,
      customerEmail,
      customerPhone,
      items,
    });

    return res.status(201).json({ success: true, order });
  } catch (err) {
    if (err.statusCode) {
      return res.status(err.statusCode).json({ success: false, message: err.message });
    }
    console.error('[order.create]', err);
    return res.status(500).json({ success: false, message: 'Something went wrong. Please try again.' });
  }
}

// ─── GET /api/orders ──────────────────────────────────────────
export async function getAll(req, res) {
  try {
    const userId = req.user.id;
    const search = (req.query.search || '').trim() || null;
    const status = (req.query.status || '').trim() || null;

    // Validate status filter if provided
    if (status && !VALID_STATUSES.has(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status filter. Must be one of: ${[...VALID_STATUSES].join(', ')}.`,
      });
    }

    const orders = await getOrders(userId, { search, status });
    return res.status(200).json({ success: true, orders });
  } catch (err) {
    console.error('[order.getAll]', err);
    return res.status(500).json({ success: false, message: 'Something went wrong. Please try again.' });
  }
}

// ─── GET /api/orders/:id ──────────────────────────────────────
export async function getOne(req, res) {
  try {
    const userId  = req.user.id;
    const orderId = req.params.id;

    const order = await getOrderById(userId, orderId);

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found.' });
    }

    return res.status(200).json({ success: true, order });
  } catch (err) {
    console.error('[order.getOne]', err);
    return res.status(500).json({ success: false, message: 'Something went wrong. Please try again.' });
  }
}

// ─── PATCH /api/orders/:id/status ────────────────────────────
export async function updateStatus(req, res) {
  try {
    const userId   = req.user.id;
    const orderId  = req.params.id;
    const newStatus = (req.body.status || '').trim();

    if (!newStatus) {
      return res.status(400).json({ success: false, message: 'status is required.' });
    }

    if (!VALID_STATUSES.has(newStatus)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Must be one of: ${[...VALID_STATUSES].join(', ')}.`,
      });
    }

    const order = await updateOrderStatus(userId, orderId, newStatus);

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found.' });
    }

    return res.status(200).json({ success: true, order });
  } catch (err) {
    if (err.statusCode) {
      return res.status(err.statusCode).json({ success: false, message: err.message });
    }
    console.error('[order.updateStatus]', err);
    return res.status(500).json({ success: false, message: 'Something went wrong. Please try again.' });
  }
}

// ─── POST /api/orders/:id/cancel ─────────────────────────────
export async function cancel(req, res) {
  try {
    const userId  = req.user.id;
    const orderId = req.params.id;

    const order = await cancelOrder(userId, orderId);

    return res.status(200).json({ success: true, order });
  } catch (err) {
    if (err.statusCode) {
      return res.status(err.statusCode).json({ success: false, message: err.message });
    }
    console.error('[order.cancel]', err);
    return res.status(500).json({ success: false, message: 'Something went wrong. Please try again.' });
  }
}
