import prisma from '../config/prisma.js';

// ─── Product Service ──────────────────────────────────────────
// All business logic and Prisma queries for Product CRUD.
// Every query is scoped to a userId — products are private per user.
//
// SECURITY: userId always comes from req.user (set by JWT middleware).
//           It is NEVER read from req.body or req.params.

// ─── Helper: serialise Decimal fields ────────────────────────
// Prisma returns Decimal objects for @db.Decimal columns.
// We convert them to plain JS numbers before returning to the controller.
function serialiseProduct(product) {
  return {
    ...product,
    costPrice:    Number(product.costPrice),
    sellingPrice: Number(product.sellingPrice),
  };
}

// ─── CREATE ───────────────────────────────────────────────────
/**
 * Creates a new product for the authenticated user.
 *
 * @param {string} userId       - From req.user.id (JWT-verified)
 * @param {object} data         - Validated product fields
 * @returns {object}            - The created product (Decimals as numbers)
 * @throws {Error} statusCode 409 if SKU already exists for this user
 */
export async function createProduct(userId, data) {
  const { name, sku, category, costPrice, sellingPrice, stock, lowStockThreshold } = data;

  // Check for duplicate SKU scoped to this user
  const duplicate = await prisma.product.findUnique({
    where: { userId_sku: { userId, sku } },
  });

  if (duplicate) {
    const err = new Error(`A product with SKU "${sku}" already exists in your catalogue.`);
    err.statusCode = 409;
    throw err;
  }

  const result = await prisma.$transaction(async (tx) => {
    const product = await tx.product.create({
      data: {
        name,
        sku,
        category,
        costPrice,
        sellingPrice,
        stock,
        lowStockThreshold,
        userId,
      },
    });

    if (stock > 0) {
      await tx.stockMovement.create({
        data: {
          type: 'OPENING_STOCK',
          quantity: stock,
          previousStock: 0,
          newStock: stock,
          productId: product.id,
          userId,
          note: 'Opening stock count',
        },
      });
    }

    return product;
  });

  return serialiseProduct(result);
}

// ─── GET ALL ──────────────────────────────────────────────────
/**
 * Returns all products belonging to the authenticated user.
 * Supports optional case-insensitive search across name, sku, category.
 *
 * @param {string} userId   - From req.user.id
 * @param {string} search   - Optional search term
 * @returns {object[]}      - Array of products (Decimals as numbers)
 */
export async function getAllProducts(userId, search) {
  // Base filter: always scope to the authenticated user
  const where = { userId };

  // Extend with search filter if a term is provided
  if (search && search.trim()) {
    const term = search.trim();
    where.OR = [
      { name:     { contains: term, mode: 'insensitive' } },
      { sku:      { contains: term, mode: 'insensitive' } },
      { category: { contains: term, mode: 'insensitive' } },
    ];
  }

  const products = await prisma.product.findMany({
    where,
    orderBy: { createdAt: 'desc' }, // newest first
  });

  return products.map(serialiseProduct);
}

// ─── GET ONE ──────────────────────────────────────────────────
/**
 * Returns a single product if it belongs to the authenticated user.
 * Returns null if not found OR if it belongs to a different user.
 * The caller is responsible for returning a 404 response.
 *
 * @param {string} userId     - From req.user.id
 * @param {string} productId  - From req.params.id
 * @returns {object|null}
 */
export async function getProductById(userId, productId) {
  const product = await prisma.product.findFirst({
    where: { id: productId, userId },
  });

  if (!product) return null;
  return serialiseProduct(product);
}

// ─── UPDATE ───────────────────────────────────────────────────
/**
 * Updates a product that belongs to the authenticated user.
 * If the SKU is being changed, checks there is no conflict with another
 * product owned by the same user.
 *
 * @param {string} userId     - From req.user.id
 * @param {string} productId  - From req.params.id
 * @param {object} data       - Validated fields to update
 * @returns {object|null}     - Updated product or null if not found
 * @throws {Error} statusCode 409 on SKU conflict
 */
export async function updateProduct(userId, productId, data) {
  // First verify the product exists and belongs to this user
  const existing = await prisma.product.findFirst({
    where: { id: productId, userId },
  });

  if (!existing) return null;

  // If the SKU is being changed, ensure the new SKU isn't already taken by this user
  if (data.sku && data.sku !== existing.sku) {
    const skuConflict = await prisma.product.findFirst({
      where: {
        userId,
        sku: data.sku,
        NOT: { id: productId }, // exclude the current product from the check
      },
    });

    if (skuConflict) {
      const err = new Error(`A product with SKU "${data.sku}" already exists in your catalogue.`);
      err.statusCode = 409;
      throw err;
    }
  }

  const updated = await prisma.product.update({
    where: { id: productId },
    data,
  });

  return serialiseProduct(updated);
}

// ─── DELETE ───────────────────────────────────────────────────
/**
 * Deletes a product that belongs to the authenticated user.
 * REJECTS deletion if the product is referenced by any historical OrderItem.
 *
 * @param {string} userId     - From req.user.id
 * @param {string} productId  - From req.params.id
 * @returns {boolean}         - true if deleted, false if not found
 * @throws {Error} statusCode 409 if product has order history
 */
export async function deleteProduct(userId, productId) {
  // First verify the product exists and belongs to this user
  const existing = await prisma.product.findFirst({
    where: { id: productId, userId },
  });

  if (!existing) return false;

  // Check if any OrderItem references this product
  // If so, deletion must be rejected to preserve historical order records
  const orderItemCount = await prisma.orderItem.count({
    where: { productId },
  });

  if (orderItemCount > 0) {
    const err = new Error(
      `Cannot delete "${existing.name}" because it is referenced by ${orderItemCount} historical order item(s). ` +
      `Deleting this product would destroy order history. Deactivate or archive it instead.`
    );
    err.statusCode = 409;
    throw err;
  }

  // deleteMany returns a count — if 0, the product didn't exist or wasn't owned by user
  const result = await prisma.product.deleteMany({
    where: { id: productId, userId },
  });

  return result.count > 0;
}

