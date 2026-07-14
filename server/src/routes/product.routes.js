import express from 'express';
import { authenticate } from '../middleware/authenticate.js';
import { create, getAll, getOne, update, remove } from '../controllers/product.controller.js';

const router = express.Router();

// ─── Product Routes ───────────────────────────────────────────
// All routes require a valid JWT — authenticate middleware runs first.

// POST   /api/products       — create a new product
router.post('/', authenticate, create);

// GET    /api/products       — list all products (supports ?search=)
router.get('/', authenticate, getAll);

// GET    /api/products/:id   — get a single product
router.get('/:id', authenticate, getOne);

// PUT    /api/products/:id   — update a product
router.put('/:id', authenticate, update);

// DELETE /api/products/:id   — delete a product
router.delete('/:id', authenticate, remove);

export default router;
