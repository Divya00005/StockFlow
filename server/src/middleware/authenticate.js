import { verifyToken } from '../utils/jwt.js';
import prisma from '../config/prisma.js';

// ─── Authentication Middleware ────────────────────────────────
// Protects routes that require a valid JWT.
//
// Expected header:
//   Authorization: Bearer <token>
//
// On success: attaches a safe user object to req.user, calls next()
// On failure: responds immediately with 401 Unauthorized

export async function authenticate(req, res, next) {
  try {
    // 1. Read the Authorization header
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. No token provided.',
      });
    }

    // 2. Strip the "Bearer " prefix
    const token = authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. Token is missing.',
      });
    }

    // 3. Verify the JWT — throws if invalid or expired
    const decoded = verifyToken(token);

    // 4. Look up the user in the database
    //    select: explicitly excludes the password hash
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        name: true,
        businessName: true,
        email: true,
        createdAt: true,
        updatedAt: true,
        // password: false  ← omitted intentionally
      },
    });

    // 5. Guard against deleted users whose tokens are still valid
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User no longer exists.',
      });
    }

    // 6. Attach the safe user object to the request
    req.user = user;

    // 7. Hand off to the next handler
    next();
  } catch (err) {
    // JWT expired or tampered
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired token.',
    });
  }
}
