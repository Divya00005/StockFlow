import {
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct,
  deleteProduct,
} from '../services/product.service.js';

// ─── Product Controller ───────────────────────────────────────
// Thin HTTP layer. Reads req, validates input, calls service, writes res.
// Business logic and Prisma queries live in product.service.js.
//
// SECURITY: userId is ALWAYS taken from req.user.id (set by authenticate
//           middleware). It is never read from req.body or req.params.

// ─── Helpers ─────────────────────────────────────────────────

/** Checks a value is a non-negative finite number. */
function isNonNegativeNumber(val) {
  return typeof val === 'number' && isFinite(val) && val >= 0;
}

/** Checks a value is a non-negative integer. */
function isNonNegativeInteger(val) {
  return Number.isInteger(val) && val >= 0;
}

// ─── POST /api/products ───────────────────────────────────────
export async function create(req, res) {
  try {
    const userId = req.user.id; // from authenticate middleware — never from body

    // Extract and normalise
    const name              = (req.body.name              || '').trim();
    const sku               = (req.body.sku               || '').trim().toUpperCase();
    const category          = (req.body.category          || '').trim();
    const costPrice         = Number(req.body.costPrice);
    const sellingPrice      = Number(req.body.sellingPrice);
    const stock             = req.body.stock             !== undefined ? Math.trunc(Number(req.body.stock))             : 0;
    const lowStockThreshold = req.body.lowStockThreshold !== undefined ? Math.trunc(Number(req.body.lowStockThreshold)) : 5;

    // Validate required string fields
    if (!name)     return res.status(400).json({ success: false, message: 'Product name is required.' });
    if (!sku)      return res.status(400).json({ success: false, message: 'SKU is required.' });
    if (!category) return res.status(400).json({ success: false, message: 'Category is required.' });

    // Validate numeric fields
    if (req.body.costPrice    === undefined || req.body.costPrice    === '')
      return res.status(400).json({ success: false, message: 'Cost price is required.' });
    if (req.body.sellingPrice === undefined || req.body.sellingPrice === '')
      return res.status(400).json({ success: false, message: 'Selling price is required.' });

    if (!isNonNegativeNumber(costPrice))
      return res.status(400).json({ success: false, message: 'Cost price must be zero or greater.' });
    if (!isNonNegativeNumber(sellingPrice))
      return res.status(400).json({ success: false, message: 'Selling price must be zero or greater.' });
    if (!isNonNegativeInteger(stock))
      return res.status(400).json({ success: false, message: 'Stock must be a non-negative whole number.' });
    if (!isNonNegativeInteger(lowStockThreshold))
      return res.status(400).json({ success: false, message: 'Low stock threshold must be a non-negative whole number.' });

    const product = await createProduct(userId, {
      name, sku, category, costPrice, sellingPrice, stock, lowStockThreshold,
    });

    return res.status(201).json({ success: true, product });
  } catch (err) {
    if (err.statusCode) return res.status(err.statusCode).json({ success: false, message: err.message });
    console.error('[product.create]', err);
    return res.status(500).json({ success: false, message: 'Something went wrong. Please try again.' });
  }
}

// ─── GET /api/products ────────────────────────────────────────
export async function getAll(req, res) {
  try {
    const userId = req.user.id;
    const search = req.query.search || '';

    const products = await getAllProducts(userId, search);

    return res.status(200).json({ success: true, products });
  } catch (err) {
    console.error('[product.getAll]', err);
    return res.status(500).json({ success: false, message: 'Something went wrong. Please try again.' });
  }
}

// ─── GET /api/products/:id ────────────────────────────────────
export async function getOne(req, res) {
  try {
    const userId    = req.user.id;
    const productId = req.params.id;

    const product = await getProductById(userId, productId);

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    return res.status(200).json({ success: true, product });
  } catch (err) {
    console.error('[product.getOne]', err);
    return res.status(500).json({ success: false, message: 'Something went wrong. Please try again.' });
  }
}

// ─── PUT /api/products/:id ────────────────────────────────────
export async function update(req, res) {
  try {
    const userId    = req.user.id;
    const productId = req.params.id;

    // Build the update payload — only include fields that were actually sent
    const updateData = {};

    if (req.body.name !== undefined) {
      const name = req.body.name.trim();
      if (!name) return res.status(400).json({ success: false, message: 'Product name cannot be empty.' });
      updateData.name = name;
    }

    if (req.body.sku !== undefined) {
      const sku = req.body.sku.trim().toUpperCase();
      if (!sku) return res.status(400).json({ success: false, message: 'SKU cannot be empty.' });
      updateData.sku = sku;
    }

    if (req.body.category !== undefined) {
      const category = req.body.category.trim();
      if (!category) return res.status(400).json({ success: false, message: 'Category cannot be empty.' });
      updateData.category = category;
    }

    if (req.body.costPrice !== undefined) {
      const costPrice = Number(req.body.costPrice);
      if (!isNonNegativeNumber(costPrice))
        return res.status(400).json({ success: false, message: 'Cost price must be zero or greater.' });
      updateData.costPrice = costPrice;
    }

    if (req.body.sellingPrice !== undefined) {
      const sellingPrice = Number(req.body.sellingPrice);
      if (!isNonNegativeNumber(sellingPrice))
        return res.status(400).json({ success: false, message: 'Selling price must be zero or greater.' });
      updateData.sellingPrice = sellingPrice;
    }

    if (req.body.stock !== undefined) {
      return res.status(400).json({
        success: false,
        message: 'Direct stock modifications are not allowed. Please use the Inventory module to adjust stock levels.'
      });
    }

    if (req.body.lowStockThreshold !== undefined) {
      const lowStockThreshold = Math.trunc(Number(req.body.lowStockThreshold));
      if (!isNonNegativeInteger(lowStockThreshold))
        return res.status(400).json({ success: false, message: 'Low stock threshold must be a non-negative whole number.' });
      updateData.lowStockThreshold = lowStockThreshold;
    }

    const product = await updateProduct(userId, productId, updateData);

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    return res.status(200).json({ success: true, product });
  } catch (err) {
    if (err.statusCode) return res.status(err.statusCode).json({ success: false, message: err.message });
    console.error('[product.update]', err);
    return res.status(500).json({ success: false, message: 'Something went wrong. Please try again.' });
  }
}

// ─── DELETE /api/products/:id ─────────────────────────────────
export async function remove(req, res) {
  try {
    const userId    = req.user.id;
    const productId = req.params.id;

    const deleted = await deleteProduct(userId, productId);

    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    return res.status(200).json({ success: true, message: 'Product deleted successfully.' });
  } catch (err) {
    // 409 Conflict if product is referenced by order history (thrown by service)
    if (err.statusCode) {
      return res.status(err.statusCode).json({ success: false, message: err.message });
    }
    console.error('[product.remove]', err);
    return res.status(500).json({ success: false, message: 'Something went wrong. Please try again.' });
  }
}
