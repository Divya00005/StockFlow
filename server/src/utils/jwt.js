import jwt from 'jsonwebtoken';

// ─── JWT Utility ─────────────────────────────────────────────
// Centralises all JWT creation and verification so the rest of
// the application never calls jsonwebtoken directly.

/**
 * Signs a JWT token containing the given payload.
 *
 * @param {object} payload - Data to encode. Should only include userId.
 * @returns {string} Signed JWT string.
 */
export function signToken(payload) {
  return jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

/**
 * Verifies and decodes a JWT token.
 *
 * @param {string} token - The raw JWT string.
 * @returns {object} Decoded payload (e.g. { userId, iat, exp }).
 * @throws {Error} If the token is invalid or expired.
 */
export function verifyToken(token) {
  return jwt.verify(token, process.env.JWT_SECRET);
}
