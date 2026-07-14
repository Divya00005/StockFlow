import { registerUser, loginUser } from '../services/auth.service.js';

// ─── Auth Controller ──────────────────────────────────────────
// Handles HTTP request/response for authentication endpoints.
// Business logic lives in auth.service.js — keep controllers thin.

// ─── Helpers ─────────────────────────────────────────────────

/**
 * Returns true if the email string looks like a valid email address.
 * This is intentionally simple — a definitive check happens at the DB constraint level.
 */
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// ─── POST /api/auth/register ──────────────────────────────────
export async function register(req, res) {
  try {
    // 1. Extract and trim input
    const name         = (req.body.name         || '').trim();
    const businessName = (req.body.businessName || '').trim();
    const email        = (req.body.email        || '').trim().toLowerCase();
    const password     = (req.body.password     || '').trim();

    // 2. Validate required fields
    if (!name) {
      return res.status(400).json({ success: false, message: 'Name is required.' });
    }
    if (!businessName) {
      return res.status(400).json({ success: false, message: 'Business name is required.' });
    }
    if (!email) {
      return res.status(400).json({ success: false, message: 'Email is required.' });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ success: false, message: 'Please provide a valid email address.' });
    }
    if (!password) {
      return res.status(400).json({ success: false, message: 'Password is required.' });
    }
    if (password.length < 8) {
      return res.status(400).json({ success: false, message: 'Password must be at least 8 characters.' });
    }

    // 3. Delegate to the service layer
    const { user, token } = await registerUser({ name, businessName, email, password });

    // 4. Respond — 201 Created
    return res.status(201).json({
      success: true,
      message: 'Account created successfully.',
      token,
      user,
    });
  } catch (err) {
    // Known service errors carry a statusCode
    if (err.statusCode) {
      return res.status(err.statusCode).json({ success: false, message: err.message });
    }
    // Unexpected errors
    console.error('[register]', err);
    return res.status(500).json({ success: false, message: 'Something went wrong. Please try again.' });
  }
}

// ─── POST /api/auth/login ─────────────────────────────────────
export async function login(req, res) {
  try {
    // 1. Extract and normalise input
    const email    = (req.body.email    || '').trim().toLowerCase();
    const password = (req.body.password || '').trim();

    // 2. Validate
    if (!email) {
      return res.status(400).json({ success: false, message: 'Email is required.' });
    }
    if (!password) {
      return res.status(400).json({ success: false, message: 'Password is required.' });
    }

    // 3. Delegate to the service layer
    const { user, token } = await loginUser({ email, password });

    // 4. Respond — 200 OK
    return res.status(200).json({
      success: true,
      message: 'Login successful.',
      token,
      user,
    });
  } catch (err) {
    if (err.statusCode) {
      return res.status(err.statusCode).json({ success: false, message: err.message });
    }
    console.error('[login]', err);
    return res.status(500).json({ success: false, message: 'Something went wrong. Please try again.' });
  }
}

// ─── GET /api/auth/me ─────────────────────────────────────────
// Requires: authenticate middleware (already ran, attached req.user)
export async function getMe(req, res) {
  // req.user was set by the authenticate middleware — already safe (no password)
  return res.status(200).json({
    success: true,
    user: req.user,
  });
}
