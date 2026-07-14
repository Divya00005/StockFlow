import express from 'express';
import { register, login, getMe } from '../controllers/auth.controller.js';
import { authenticate } from '../middleware/authenticate.js';

const router = express.Router();

// ─── Auth Routes ──────────────────────────────────────────────

// POST /api/auth/register — create a new account
router.post('/register', register);

// POST /api/auth/login — sign in with email + password
router.post('/login', login);

// GET /api/auth/me — return the authenticated user
// authenticate middleware runs first; rejects requests without a valid JWT
router.get('/me', authenticate, getMe);

export default router;
