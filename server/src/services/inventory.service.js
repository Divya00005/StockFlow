import prisma from '../config/prisma.js';

// Helper to convert Prisma Decimals to Numbers
function serialiseProduct(product) {
  if (!product) return null;
  return {
    ...product,
    costPrice: Number(product.costPrice),
    sellingPrice: Number(product.sellingPrice),
  };
}

/**
 * Record a STOCK_IN movement and increment product stock.
 */
export async function stockIn(userId, productId, { quantity, note }) {
  // 1. Verify product belongs to user
  const product = await prisma.product.findFirst({
    where: { id: productId, userId },
  });

  if (!product) {
    const err = new Error('Product not found.');
    err.statusCode = 404;
    throw err;
  }

  // 2. Perform atomic transaction
  const result = await prisma.$transaction(async (tx) => {
    const previousStock = product.stock;
    const newStock = previousStock + quantity;

    // Update Product Stock
    const updatedProduct = await tx.product.update({
      where: { id: productId },
      data: { stock: { increment: quantity } },
    });

    // Create Stock Movement
    const movement = await tx.stockMovement.create({
      data: {
        type: 'STOCK_IN',
        quantity,
        previousStock,
        newStock,
        note: note ? note.trim() : null,
        productId,
        userId,
      },
    });

    return { product: updatedProduct, movement };
  });

  return {
    product: serialiseProduct(result.product),
    movement: result.movement,
  };
}

/**
 * Record a STOCK_OUT movement and decrement product stock safely (prevent negative).
 */
export async function stockOut(userId, productId, { quantity, note }) {
  // 1. Check if product exists and belongs to user
  const product = await prisma.product.findFirst({
    where: { id: productId, userId },
  });

  if (!product) {
    const err = new Error('Product not found.');
    err.statusCode = 404;
    throw err;
  }

  // 2. Check sufficient stock in JS first (fast reject)
  if (product.stock < quantity) {
    const err = new Error(`Insufficient stock. Current stock is ${product.stock}, but requested to remove ${quantity}.`);
    err.statusCode = 400;
    throw err;
  }

  try {
    // 3. Perform atomic transaction with conditional database update to prevent race conditions
    const result = await prisma.$transaction(async (tx) => {
      const previousStock = product.stock;
      const newStock = previousStock - quantity;

      // Update product stock atomically, checking if current stock >= quantity
      const updatedProduct = await tx.product.update({
        where: {
          id: productId,
          userId, // double check ownership
          stock: { gte: quantity }, // conditional check at database level
        },
        data: {
          stock: { decrement: quantity },
        },
      });

      // Create Stock Movement
      const movement = await tx.stockMovement.create({
        data: {
          type: 'STOCK_OUT',
          quantity: -quantity, // store as negative in movement ledger
          previousStock,
          newStock,
          note: note ? note.trim() : null,
          productId,
          userId,
        },
      });

      return { product: updatedProduct, movement };
    });

    return {
      product: serialiseProduct(result.product),
      movement: result.movement,
    };
  } catch (err) {
    // Prisma throws P2025 if the record is not found (meaning condition stock >= quantity failed)
    if (err.code === 'P2025') {
      const latestProduct = await prisma.product.findFirst({
        where: { id: productId, userId },
      });
      if (!latestProduct) {
        const error = new Error('Product not found.');
        error.statusCode = 404;
        throw error;
      }
      const error = new Error(`Insufficient stock. Current stock is ${latestProduct.stock}, but requested to remove ${quantity}.`);
      error.statusCode = 400;
      throw error;
    }
    throw err;
  }
}

/**
 * Record a manual ADJUSTMENT movement to reach a target count.
 */
export async function adjustStock(userId, productId, { newStock, note }) {
  // 1. Verify product belongs to user
  const product = await prisma.product.findFirst({
    where: { id: productId, userId },
  });

  if (!product) {
    const err = new Error('Product not found.');
    err.statusCode = 404;
    throw err;
  }

  const previousStock = product.stock;
  if (previousStock === newStock) {
    const err = new Error('No stock change occurred. New stock matches current stock.');
    err.statusCode = 400;
    throw err;
  }

  const quantity = newStock - previousStock;

  // 2. Perform transaction
  const result = await prisma.$transaction(async (tx) => {
    // Update Product Stock
    const updatedProduct = await tx.product.update({
      where: { id: productId },
      data: { stock: newStock },
    });

    // Create Stock Movement
    const movement = await tx.stockMovement.create({
      data: {
        type: 'ADJUSTMENT',
        quantity,
        previousStock,
        newStock,
        note: note ? note.trim() : null,
        productId,
        userId,
      },
    });

    return { product: updatedProduct, movement };
  });

  return {
    product: serialiseProduct(result.product),
    movement: result.movement,
  };
}

/**
 * Retrieve list of movements belonging to user with optional type and productId filters.
 */
export async function getMovements(userId, { type, productId }) {
  // Enforce security: if a productId is passed, verify it belongs to this user.
  if (productId) {
    const product = await prisma.product.findFirst({
      where: { id: productId, userId },
    });
    if (!product) {
      // Do not expose other user's data; safely return empty array
      return [];
    }
  }

  const where = { userId };
  if (type) {
    where.type = type;
  }
  if (productId) {
    where.productId = productId;
  }

  const movements = await prisma.stockMovement.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: {
      product: {
        select: {
          id: true,
          name: true,
          sku: true,
        },
      },
    },
  });

  return movements;
}

/**
 * Get products under or equal to low stock threshold.
 */
export async function getLowStockProducts(userId) {
  const products = await prisma.product.findMany({
    where: {
      userId,
      stock: { gt: 0 },
    },
    orderBy: { stock: 'asc' },
  });

  // Filter in memory: stock <= lowStockThreshold
  const filtered = products.filter((p) => p.stock <= p.lowStockThreshold);
  return filtered.map(serialiseProduct);
}

/**
 * Get products out of stock.
 */
export async function getOutOfStockProducts(userId) {
  const products = await prisma.product.findMany({
    where: {
      userId,
      stock: 0,
    },
    orderBy: { name: 'asc' },
  });

  return products.map(serialiseProduct);
}
