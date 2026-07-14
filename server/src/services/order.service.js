import prisma from '../config/prisma.js';

// ─── Order Service ─────────────────────────────────────────────
// All business logic and Prisma queries for Order Management.
// Every query is scoped to a userId — orders are private per user.
//
// SECURITY: userId always comes from req.user (set by JWT middleware).
//           Financial values (prices, totals) are NEVER taken from the frontend.
//           unitPrice is always snapshotted from Product.sellingPrice at query time.

// ─── Helpers ──────────────────────────────────────────────────

/** Convert Prisma Decimal fields to Numbers for safe JSON serialisation. */
function serialiseOrder(order) {
  return {
    ...order,
    subtotal: Number(order.subtotal),
    items: order.items
      ? order.items.map((item) => ({
          ...item,
          unitPrice: Number(item.unitPrice),
          lineTotal: Number(item.lineTotal),
        }))
      : undefined,
  };
}

/**
 * Generate a random order number in the format ORD-YYYYMMDD-XXXX.
 * XXXX is 4 random uppercase alphanumeric characters.
 * Example: ORD-20260714-A3F7
 */
function generateOrderNumber() {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm   = String(now.getMonth() + 1).padStart(2, '0');
  const dd   = String(now.getDate()).padStart(2, '0');
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let suffix = '';
  for (let i = 0; i < 4; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `ORD-${yyyy}${mm}${dd}-${suffix}`;
}

// ─── Valid next-status map ─────────────────────────────────────
const NEXT_STATUS = {
  PLACED:    'CONFIRMED',
  CONFIRMED: 'PICKED',
  PICKED:    'PACKED',
  PACKED:    'SHIPPED',
  SHIPPED:   'DELIVERED',
};

const CANCELLABLE_STATUSES = new Set(['PLACED', 'CONFIRMED']);

// ─── CREATE ORDER ─────────────────────────────────────────────
/**
 * Creates a new multi-product order atomically.
 *
 * Flow:
 *  1. Validate all products belong to authenticated user.
 *  2. Snapshot prices, compute line totals and subtotal.
 *  3. Generate unique order number (retry on collision).
 *  4. BEGIN TRANSACTION:
 *     a. Atomically deduct stock for every product (db-level conditional).
 *     b. Create Order.
 *     c. Create OrderItems.
 *     d. Create STOCK_OUT StockMovements.
 *  5. COMMIT — or ROLLBACK on any failure.
 *
 * @param {string} userId   - From req.user.id
 * @param {object} data     - { customerName, customerEmail, customerPhone, items }
 * @returns {object}        - Created order with items
 */
export async function createOrder(userId, data) {
  const { customerName, customerEmail, customerPhone, items } = data;

  // ── 1. Fetch all requested products in one round-trip ────────
  const productIds = items.map((i) => i.productId);
  const products = await prisma.product.findMany({
    where: { id: { in: productIds }, userId },
  });

  // Verify every requested product was found and belongs to this user
  if (products.length !== productIds.length) {
    const foundIds = new Set(products.map((p) => p.id));
    const missing = productIds.filter((id) => !foundIds.has(id));
    const err = new Error(
      `Product(s) not found or do not belong to your account: ${missing.join(', ')}`
    );
    err.statusCode = 404;
    throw err;
  }

  // ── 2. Build item details with price snapshots ────────────────
  const productMap = Object.fromEntries(products.map((p) => [p.id, p]));
  const enrichedItems = items.map((item) => {
    const product     = productMap[item.productId];
    const unitPrice   = Number(product.sellingPrice); // snapshot at this moment
    const lineTotal   = unitPrice * item.quantity;
    return {
      productId: item.productId,
      quantity:  item.quantity,
      unitPrice,
      lineTotal,
      productName: product.name, // for note
    };
  });

  const subtotal = enrichedItems.reduce((sum, i) => sum + i.lineTotal, 0);

  // ── 3. Generate unique order number with retry on collision ───
  let orderNumber;
  let created = null;
  const MAX_RETRIES = 5;

  for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
    orderNumber = generateOrderNumber();

    try {
      // ── 4. Atomic transaction ──────────────────────────────────
      created = await prisma.$transaction(async (tx) => {
        // 4a. Atomically deduct stock for every item
        for (const item of enrichedItems) {
          try {
            await tx.product.update({
              where: {
                id:     item.productId,
                userId,                         // ownership double-check
                stock:  { gte: item.quantity }, // db-level stock boundary
              },
              data: { stock: { decrement: item.quantity } },
            });
          } catch (stockErr) {
            if (stockErr.code === 'P2025') {
              // Condition failed: either not found or insufficient stock
              const current = await tx.product.findFirst({
                where: { id: item.productId, userId },
              });
              if (!current) {
                const e = new Error(`Product not found: ${item.productId}`);
                e.statusCode = 404;
                throw e;
              }
              const e = new Error(
                `Insufficient stock for "${current.name}". Available: ${current.stock}, Requested: ${item.quantity}.`
              );
              e.statusCode = 400;
              throw e;
            }
            throw stockErr;
          }
        }

        // 4b. Create the Order record
        const order = await tx.order.create({
          data: {
            orderNumber,
            customerName,
            customerEmail: customerEmail || null,
            customerPhone: customerPhone || null,
            subtotal,
            userId,
          },
        });

        // 4c. Create OrderItems with price snapshots
        await tx.orderItem.createMany({
          data: enrichedItems.map((item) => ({
            orderId:   order.id,
            productId: item.productId,
            quantity:  item.quantity,
            unitPrice: item.unitPrice,
            lineTotal: item.lineTotal,
          })),
        });

        // 4d. Create STOCK_OUT StockMovements for audit trail
        //     We need previousStock for each — reload updated products inside tx
        const updatedProducts = await tx.product.findMany({
          where: { id: { in: productIds }, userId },
        });
        const updatedProductMap = Object.fromEntries(
          updatedProducts.map((p) => [p.id, p])
        );

        await tx.stockMovement.createMany({
          data: enrichedItems.map((item) => {
            const updatedProduct = updatedProductMap[item.productId];
            const newStock       = updatedProduct.stock;
            const previousStock  = newStock + item.quantity; // reverse-calculate
            return {
              type:         'STOCK_OUT',
              quantity:     -item.quantity, // negative = stock reduced
              previousStock,
              newStock,
              note:         `Order ${orderNumber}`,
              productId:    item.productId,
              userId,
            };
          }),
        });

        return order;
      });

      // If we reach here, transaction committed — break out of retry loop
      break;
    } catch (txErr) {
      // P2002 = unique constraint violation on [userId, orderNumber]
      if (txErr.code === 'P2002' && attempt < MAX_RETRIES - 1) {
        // Collision: regenerate order number and retry
        continue;
      }
      // Re-throw any domain or final collision error
      throw txErr;
    }
  }

  // ── 5. Return full order with items and product details ───────
  const fullOrder = await prisma.order.findUnique({
    where: { id: created.id },
    include: {
      items: {
        include: {
          product: { select: { id: true, name: true, sku: true } },
        },
      },
    },
  });

  return serialiseOrder(fullOrder);
}

// ─── GET ALL ORDERS ───────────────────────────────────────────
/**
 * Returns all orders belonging to the authenticated user.
 * Supports optional search and status filtering.
 *
 * @param {string} userId   - From req.user.id
 * @param {object} filters  - { search, status }
 * @returns {object[]}
 */
export async function getOrders(userId, { search, status }) {
  const where = { userId };

  if (status) {
    where.status = status;
  }

  if (search && search.trim()) {
    const term = search.trim();
    where.OR = [
      { orderNumber:   { contains: term, mode: 'insensitive' } },
      { customerName:  { contains: term, mode: 'insensitive' } },
      { customerEmail: { contains: term, mode: 'insensitive' } },
      { customerPhone: { contains: term, mode: 'insensitive' } },
    ];
  }

  const orders = await prisma.order.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: {
      items: {
        select: { id: true, quantity: true },
      },
    },
  });

  return orders.map((order) => ({
    ...order,
    subtotal:   Number(order.subtotal),
    itemsCount: order.items.length,
  }));
}

// ─── GET SINGLE ORDER ─────────────────────────────────────────
/**
 * Returns a single order with all items if it belongs to the authenticated user.
 *
 * @param {string} userId   - From req.user.id
 * @param {string} orderId  - From req.params.id
 * @returns {object|null}
 */
export async function getOrderById(userId, orderId) {
  const order = await prisma.order.findFirst({
    where: { id: orderId, userId },
    include: {
      items: {
        include: {
          product: { select: { id: true, name: true, sku: true } },
        },
      },
    },
  });

  if (!order) return null;
  return serialiseOrder(order);
}

// ─── UPDATE ORDER STATUS ──────────────────────────────────────
/**
 * Advances an order to the next allowed status.
 * Only the immediate next status in the workflow is allowed.
 *
 * @param {string} userId   - From req.user.id
 * @param {string} orderId  - From req.params.id
 * @param {string} newStatus - Requested new status
 * @returns {object|null}
 */
export async function updateOrderStatus(userId, orderId, newStatus) {
  const order = await prisma.order.findFirst({
    where: { id: orderId, userId },
  });

  if (!order) return null;

  const currentStatus = order.status;

  // Cannot transition from terminal states
  if (currentStatus === 'DELIVERED') {
    const err = new Error('Order is already delivered. No further status changes are allowed.');
    err.statusCode = 400;
    throw err;
  }
  if (currentStatus === 'CANCELLED') {
    const err = new Error('Order is cancelled. No further status changes are allowed.');
    err.statusCode = 400;
    throw err;
  }

  // Cannot use this endpoint to cancel
  if (newStatus === 'CANCELLED') {
    const err = new Error('Use the cancellation endpoint to cancel an order.');
    err.statusCode = 400;
    throw err;
  }

  // Same status check
  if (currentStatus === newStatus) {
    const err = new Error(`Order status is already ${currentStatus}.`);
    err.statusCode = 400;
    throw err;
  }

  // Validate it is exactly the next allowed status
  const expectedNext = NEXT_STATUS[currentStatus];
  if (newStatus !== expectedNext) {
    const err = new Error(
      `Invalid status transition. Current status is ${currentStatus}. ` +
      `The only allowed next status is ${expectedNext}.`
    );
    err.statusCode = 400;
    throw err;
  }

  const updated = await prisma.order.update({
    where: { id: orderId },
    data:  { status: newStatus },
    include: {
      items: {
        include: {
          product: { select: { id: true, name: true, sku: true } },
        },
      },
    },
  });

  return serialiseOrder(updated);
}

// ─── CANCEL ORDER ─────────────────────────────────────────────
/**
 * Cancels an order and restores stock for every item.
 * Only PLACED and CONFIRMED orders are eligible.
 *
 * @param {string} userId   - From req.user.id
 * @param {string} orderId  - From req.params.id
 * @returns {object}        - Updated cancelled order
 */
export async function cancelOrder(userId, orderId) {
  const order = await prisma.order.findFirst({
    where: { id: orderId, userId },
    include: {
      items: {
        include: {
          product: { select: { id: true, name: true, sku: true } },
        },
      },
    },
  });

  if (!order) {
    const err = new Error('Order not found.');
    err.statusCode = 404;
    throw err;
  }

  if (order.status === 'CANCELLED') {
    const err = new Error('Order is already cancelled.');
    err.statusCode = 400;
    throw err;
  }

  if (!CANCELLABLE_STATUSES.has(order.status)) {
    const err = new Error(
      `Order cannot be cancelled. Only PLACED or CONFIRMED orders can be cancelled. ` +
      `Current status: ${order.status}.`
    );
    err.statusCode = 400;
    throw err;
  }

  // Restore stock and create STOCK_IN movements inside a transaction
  await prisma.$transaction(async (tx) => {
    for (const item of order.items) {
      // Get current stock to build movement record
      const currentProduct = await tx.product.findFirst({
        where: { id: item.productId },
      });

      if (!currentProduct) {
        // Product may have been deleted — skip stock restoration but allow cancellation
        continue;
      }

      const previousStock = currentProduct.stock;
      const newStock      = previousStock + item.quantity;

      // Restore stock
      await tx.product.update({
        where: { id: item.productId },
        data:  { stock: { increment: item.quantity } },
      });

      // Create STOCK_IN movement for audit trail
      await tx.stockMovement.create({
        data: {
          type:         'STOCK_IN',
          quantity:     item.quantity,
          previousStock,
          newStock,
          note:         `Cancelled order ${order.orderNumber}`,
          productId:    item.productId,
          userId,
        },
      });
    }

    // Mark order as cancelled
    await tx.order.update({
      where: { id: orderId },
      data:  { status: 'CANCELLED' },
    });
  });

  // Return the updated cancelled order
  const cancelled = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      items: {
        include: {
          product: { select: { id: true, name: true, sku: true } },
        },
      },
    },
  });

  return serialiseOrder(cancelled);
}
