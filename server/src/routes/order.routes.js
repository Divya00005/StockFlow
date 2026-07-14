import { Router } from 'express';
import { authenticate } from '../middleware/authenticate.js';
import {
  create,
  getAll,
  getOne,
  updateStatus,
  cancel,
} from '../controllers/order.controller.js';

// ─── Order Routes ─────────────────────────────────────────────
// All routes require a valid JWT (authenticate middleware).
// Mounted at /api/orders in app.js.

const router = Router();

// All order routes require authentication
router.use(authenticate);

// POST   /api/orders          — create a new order (atomic, multi-product)
router.post('/', create);

// GET    /api/orders          — list orders for authenticated user (search + status filter)
router.get('/', getAll);

// GET    /api/orders/:id      — get single order with items
router.get('/:id', getOne);

// PATCH  /api/orders/:id/status — advance order to next valid status
router.patch('/:id/status', updateStatus);

// POST   /api/orders/:id/cancel — cancel order and restore stock
router.post('/:id/cancel', cancel);

export default router;
