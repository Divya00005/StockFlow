import {
  stockIn as serviceStockIn,
  stockOut as serviceStockOut,
  adjustStock as serviceAdjustStock,
  getMovements as serviceGetMovements,
  getLowStockProducts as serviceGetLowStock,
  getOutOfStockProducts as serviceGetOutOfStock,
} from '../services/inventory.service.js';

// Helper to check if value is a positive integer
function isPositiveInteger(val) {
  const num = Number(val);
  return Number.isInteger(num) && num > 0;
}

// Helper to check if value is a non-negative integer
function isNonNegativeInteger(val) {
  const num = Number(val);
  return Number.isInteger(num) && num >= 0;
}

// Valid movement types
const VALID_MOVEMENT_TYPES = ['OPENING_STOCK', 'STOCK_IN', 'STOCK_OUT', 'ADJUSTMENT'];

/**
 * Handle stock insertion request.
 */
export async function stockIn(req, res) {
  try {
    const userId = req.user.id;
    const productId = req.params.productId;
    const { quantity, note } = req.body;

    if (quantity === undefined || quantity === '') {
      return res.status(400).json({ success: false, message: 'Quantity is required.' });
    }

    if (!isPositiveInteger(quantity)) {
      return res.status(400).json({ success: false, message: 'Quantity must be a positive whole number.' });
    }

    const result = await serviceStockIn(userId, productId, {
      quantity: Number(quantity),
      note,
    });

    return res.status(200).json({
      success: true,
      message: 'Stock added successfully.',
      product: result.product,
      movement: result.movement,
    });
  } catch (err) {
    if (err.statusCode) {
      return res.status(err.statusCode).json({ success: false, message: err.message });
    }
    console.error('[inventory.stockIn]', err);
    return res.status(500).json({ success: false, message: 'Something went wrong. Please try again.' });
  }
}

/**
 * Handle stock removal request.
 */
export async function stockOut(req, res) {
  try {
    const userId = req.user.id;
    const productId = req.params.productId;
    const { quantity, note } = req.body;

    if (quantity === undefined || quantity === '') {
      return res.status(400).json({ success: false, message: 'Quantity is required.' });
    }

    if (!isPositiveInteger(quantity)) {
      return res.status(400).json({ success: false, message: 'Quantity must be a positive whole number.' });
    }

    const result = await serviceStockOut(userId, productId, {
      quantity: Number(quantity),
      note,
    });

    return res.status(200).json({
      success: true,
      message: 'Stock removed successfully.',
      product: result.product,
      movement: result.movement,
    });
  } catch (err) {
    if (err.statusCode) {
      return res.status(err.statusCode).json({ success: false, message: err.message });
    }
    console.error('[inventory.stockOut]', err);
    return res.status(500).json({ success: false, message: 'Something went wrong. Please try again.' });
  }
}

/**
 * Handle manual stock count adjustment request.
 */
export async function adjust(req, res) {
  try {
    const userId = req.user.id;
    const productId = req.params.productId;
    const { newStock, note } = req.body;

    if (newStock === undefined || newStock === '') {
      return res.status(400).json({ success: false, message: 'New stock quantity is required.' });
    }

    if (!isNonNegativeInteger(newStock)) {
      return res.status(400).json({ success: false, message: 'New stock must be a non-negative whole number.' });
    }

    const result = await serviceAdjustStock(userId, productId, {
      newStock: Number(newStock),
      note,
    });

    return res.status(200).json({
      success: true,
      message: 'Stock adjustment completed successfully.',
      product: result.product,
      movement: result.movement,
    });
  } catch (err) {
    if (err.statusCode) {
      return res.status(err.statusCode).json({ success: false, message: err.message });
    }
    console.error('[inventory.adjust]', err);
    return res.status(500).json({ success: false, message: 'Something went wrong. Please try again.' });
  }
}

/**
 * Retrieve stock movement history.
 */
export async function getMovements(req, res) {
  try {
    const userId = req.user.id;
    const { type, productId } = req.query;

    if (type && !VALID_MOVEMENT_TYPES.includes(type)) {
      return res.status(400).json({ success: false, message: 'Invalid movement type.' });
    }

    const movements = await serviceGetMovements(userId, { type, productId });

    return res.status(200).json({
      success: true,
      movements,
    });
  } catch (err) {
    console.error('[inventory.getMovements]', err);
    return res.status(500).json({ success: false, message: 'Something went wrong. Please try again.' });
  }
}

/**
 * Retrieve low-stock products.
 */
export async function getLowStock(req, res) {
  try {
    const userId = req.user.id;
    const products = await serviceGetLowStock(userId);
    return res.status(200).json({
      success: true,
      products,
    });
  } catch (err) {
    console.error('[inventory.getLowStock]', err);
    return res.status(500).json({ success: false, message: 'Something went wrong. Please try again.' });
  }
}

/**
 * Retrieve out-of-stock products.
 */
export async function getOutOfStock(req, res) {
  try {
    const userId = req.user.id;
    const products = await serviceGetOutOfStock(userId);
    return res.status(200).json({
      success: true,
      products,
    });
  } catch (err) {
    console.error('[inventory.getOutOfStock]', err);
    return res.status(500).json({ success: false, message: 'Something went wrong. Please try again.' });
  }
}
