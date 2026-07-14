import express from 'express';
import { authenticate } from '../middleware/authenticate.js';
import { getDashboard } from '../controllers/analytics.controller.js';

const router = express.Router();

// All analytics routes require authentication
router.use(authenticate);

// GET /api/analytics/dashboard
router.get('/dashboard', getDashboard);

export default router;
