import express from 'express';
import { authenticate } from '../middleware/authenticate.js';
import {
  stockIn,
  stockOut,
  adjust,
  getMovements,
  getLowStock,
  getOutOfStock,
} from '../controllers/inventory.controller.js';

const router = express.Router();

// ─── Inventory Routes ─────────────────────────────────────────
// All routes require authentication.

// POST /api/inventory/:productId/stock-in — Record stock insertion
router.post('/:productId/stock-in', authenticate, stockIn);

// POST /api/inventory/:productId/stock-out — Record stock removal safely
router.post('/:productId/stock-out', authenticate, stockOut);

// POST /api/inventory/:productId/adjust — Record manual stock count adjustment
router.post('/:productId/adjust', authenticate, adjust);

// GET /api/inventory/movements — List stock movement history with optional type/productId filters
router.get('/movements', authenticate, getMovements);

// GET /api/inventory/low-stock — List products under low-stock threshold
router.get('/low-stock', authenticate, getLowStock);

// GET /api/inventory/out-of-stock — List products that are out of stock
router.get('/out-of-stock', authenticate, getOutOfStock);

export default router;
